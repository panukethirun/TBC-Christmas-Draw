// The fireworks scenes, single (engine.js) and group (groupEngine.js): a snowy village under a
// dark green winter night. Shells climb from behind the roofs and open in many shapes, their
// light falling on the snow below. The shell that carries a number bursts, and its sparks
// turn back and gather into the figures. fireworkCard.js takes it from there.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  pick,
  rnd,
  sheet,
  stage,
  TAU,
} from "./paintKit.js";

export const lerp = (a, b, q) => a + (b - a) * q;
const chan = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** The colour q of the way from a to b, as "r,g,b". */
export const blend = (a, b, q) => {
  const A = chan(a),
    B = chan(b);
  return A.map((v, i) => Math.round(lerp(v, B[i], q))).join(",");
};

/* ---------- a shell ---------- */

// Soft dots of light, one per colour, painted when first needed.
const dots = new Map();
export function dot(rgb) {
  if (!dots.has(rgb)) {
    if (dots.size > 80) dots.clear();
    const s = sheet(64, 64, 1),
      q = s.g.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, "rgba(255,255,255,1)");
    q.addColorStop(0.09, "rgba(255,255,255,.95)");
    q.addColorStop(0.2, `rgba(${rgb},.9)`);
    q.addColorStop(0.42, `rgba(${rgb},.32)`);
    q.addColorStop(0.68, `rgba(${rgb},.09)`);
    q.addColorStop(1, `rgba(${rgb},0)`);
    s.g.fillStyle = q;
    s.g.fillRect(0, 0, 64, 64);
    dots.set(rgb, s.cv);
  }
  return dots.get(rgb);
}
// A wide, even light, for the sky and the snow.
const lights = new Map();
function lightOf(rgb) {
  if (!lights.has(rgb)) {
    if (lights.size > 40) lights.clear();
    lights.set(rgb, paintGlow(96, rgb, 1).cv);
  }
  return lights.get(rgb);
}

// n directions spread evenly over a ball, turned at random, flattened onto the sky: a real
// shell is round, so its sparks crowd towards the rim.
function ball(n, near = 0.9) {
  const turn = rnd(0, TAU),
    tip = rnd(-0.5, 0.5),
    c = Math.cos(tip),
    s = Math.sin(tip);
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996 + turn,
      z = Math.sin(a) * r,
      v = rnd(near, 1);
    return { dx: Math.cos(a) * r * v, dy: (y * c - z * s) * v };
  });
}
const lined = (pts, jitter = 0.012) =>
  pts.map(([x, y]) => ({
    dx: x + rnd(-jitter, jitter),
    dy: y + rnd(-jitter, jitter),
  }));
const turned = (pts, a) =>
  pts.map(([x, y]) => [
    x * Math.cos(a) - y * Math.sin(a),
    x * Math.sin(a) + y * Math.cos(a),
  ]);

const GOLD = "#f6d79b",
  PALE = "#fff3d8";
// What a shell is made of: parts, each a set of sparks that fly alike. k: how soon the air
// stops them; trail: how long a spark glows behind itself (s); fall: how fast it sinks;
// w: its thickness; head: the size of its bright tip; to: the colour it turns.
const SHELLS = {
  // Long petals that change colour at the tips.
  chrys: (c1, c2) => [
    { s: ball(96), k: 3.4, trail: 0.42, w: 1, head: 1, c: c1, to: c2 },
    {
      s: ball(26, 0.8),
      k: 3.4,
      trail: 0.2,
      w: 0.9,
      head: 0.8,
      c: PALE,
      size: 0.4,
    },
  ],
  // A round head of bright points with a second colour at its heart.
  peony: (c1, c2) => [
    { s: ball(120), k: 3.6, trail: 0.13, w: 1.1, head: 1.5, c: c1 },
    { s: ball(40), k: 3.6, trail: 0.1, w: 1, head: 1.2, c: c2, size: 0.46 },
  ],
  // Gold that hangs and trails down like branches.
  willow: () => [
    {
      s: ball(84, 0.55),
      k: 2.5,
      trail: 0.78,
      w: 0.8,
      head: 0.6,
      c: GOLD,
      fall: 0.62,
      life: 1.5,
      glitter: 1,
    },
  ],
  // A few thick arms, each with a bright end.
  palm: (c1, c2) => [
    {
      s: Array.from({ length: 13 }, (_, i) => {
        const a = (i / 13) * TAU + rnd(-0.12, 0.12),
          v = rnd(0.82, 1);
        return { dx: Math.cos(a) * v, dy: Math.sin(a) * v - 0.12 };
      }),
      k: 2.9,
      trail: 0.6,
      w: 2.7,
      head: 2.4,
      c: GOLD,
      to: c1,
      fall: 0.42,
      life: 1.15,
    },
    { s: ball(30), k: 3.6, trail: 0.12, w: 1, head: 1.1, c: c2, size: 0.34 },
  ],
  // A ball inside a tilted ring.
  saturn: (c1, c2) => {
    const tilt = pick([-1, 1]) * rnd(0.25, 0.5);
    return [
      {
        s: lined(
          turned(
            Array.from({ length: 66 }, (_, i) => {
              const a = (i / 66) * TAU;
              return [Math.cos(a), Math.sin(a) * 0.3];
            }),
            tilt,
          ),
        ),
        k: 3.8,
        trail: 0.12,
        w: 1.2,
        head: 1.5,
        c: c2,
      },
      { s: ball(76), k: 3.8, trail: 0.2, w: 1, head: 1.1, c: c1, size: 0.56 },
    ];
  },
  // Sparks that each split into four.
  crossette: (c1, c2) => {
    const CUT = 0.42,
      k = 3.2,
      e = 1 - Math.exp(-k * CUT),
      first = ball(22, 0.8),
      a0 = rnd(0, TAU);
    return [
      { s: first, k, trail: 0.24, w: 1.5, head: 1.6, c: c1, until: CUT },
      {
        s: first.flatMap(({ dx, dy }) =>
          [0, 1, 2, 3].map((i) => {
            const a = a0 + (i * TAU) / 4;
            return {
              bx: dx * e,
              by: dy * e + 0.16 * (CUT - e / k),
              dx: Math.cos(a) * 0.3,
              dy: Math.sin(a) * 0.3,
            };
          }),
        ),
        k: 5,
        trail: 0.2,
        w: 1.1,
        head: 1.2,
        c: c2,
        from: CUT,
        life: 0.72,
      },
    ];
  },
  // A six-armed snowflake.
  flake: (c1, c2) => {
    const arm = [];
    for (let i = 1; i <= 9; i++) arm.push([0, -i / 9]);
    for (const [at, len] of [
      [0.46, 0.3],
      [0.74, 0.22],
    ])
      for (const m of [-1, 1])
        for (let i = 1; i <= 3; i++)
          arm.push([(m * len * i * 0.76) / 3, -at - (len * i * 0.6) / 3]);
    const lean = rnd(-0.2, 0.2);
    return [
      {
        s: lined(
          Array.from({ length: 6 }, (_, i) =>
            turned(arm, (i * TAU) / 6 + lean),
          ).flat(),
          0.006,
        ),
        k: 4.4,
        trail: 0.07,
        w: 1.1,
        head: 1.6,
        c: pick(["#dff1ff", c1]),
        fall: 0.1,
      },
      {
        s: ball(14),
        k: 4.4,
        trail: 0.08,
        w: 1,
        head: 1,
        c: c2,
        size: 0.13,
        fall: 0.1,
      },
    ];
  },
  // The star over Bethlehem: four long points and four short ones.
  star: (c1, c2) => {
    const P = Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * TAU - TAU / 4,
          r = i % 2 ? 0.27 : i % 4 ? 0.56 : 1;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      pts = P.flatMap(([x, y], i) => {
        const [u, v] = P[(i + 1) % 16];
        return [0, 0.2, 0.4, 0.6, 0.8].map((q) => [
          lerp(x, u, q),
          lerp(y, v, q),
        ]);
      });
    return [
      {
        s: lined(pts, 0.006),
        k: 4.2,
        trail: 0.09,
        w: 1.1,
        head: 1.5,
        c: c1,
        fall: 0.1,
      },
      {
        s: ball(18),
        k: 4.2,
        trail: 0.12,
        w: 1,
        head: 1,
        c: c2,
        size: 0.16,
        fall: 0.1,
      },
    ];
  },
};
const TYPES = Object.keys(SHELLS),
  // Full and round enough to carry a number.
  GRAND = ["chrys", "willow", "peony", "palm", "saturn"];

const BANDS = 6;
/**
 * A shell bursting at x, y to a radius r. draw(g, a, dim) paints it a seconds after the
 * burst; light(a) is how bright it lights what is around it; life: seconds until it is out;
 * quick: how much sooner than usual it is fully open.
 */
export function shell({
  x,
  y,
  r,
  type,
  c1,
  c2,
  life = 1.1,
  quick = 1,
  smoke = true,
}) {
  // The split sparks are timed to their own speed.
  if (type === "crossette") quick = 1;
  const parts = SHELLS[type](c1, c2).map((p) => ({
    size: 1,
    fall: 0.16,
    from: 0,
    until: 9,
    ...p,
    k: p.k * quick,
    span: (p.life ?? 1) * life,
    s: p.s.map((s) => ({
      ...s,
      bx: s.bx ?? 0,
      by: s.by ?? 0,
      // Sparks go out one by one.
      end: (p.life ?? 1) * life * rnd(0.72, 1),
      tw: rnd(0, TAU),
    })),
  }));
  const rgb = blend(parts[0].c, "#ffffff", 0.1),
    unit = Math.max(0.7, r * 0.0068 + 0.35),
    haze =
      smoke &&
      [0, 1, 2].map(() => [rnd(-0.3, 0.3), rnd(-0.25, 0.2), rnd(0.5, 0.8)]);
  const over = Math.max(...parts.map((p) => p.from + p.span + p.trail));
  const light = (a) =>
    a < 0
      ? 0
      : Math.min(1, a / 0.03) *
        (0.62 * Math.exp(-a * 7) + 0.38 * clamp(1 - a / (life * 1.05), 0, 1));

  function part(g, p, A, dim) {
    const a = A - p.from;
    if (a <= 0 || A > p.until + p.trail) return;
    const k = p.k,
      R = r * p.size,
      sink = p.fall * r,
      hue = p.to
        ? blend(p.c, p.to, clamp((a / p.span - 0.3) / 0.25, 0, 1))
        : blend(p.c, p.c, 0),
      live = clamp((p.span + p.trail - a) / (p.span * 0.45), 0, 1) * dim,
      // Where every spark is after s seconds, in its own direction and down.
      at = (s) => {
        const e = 1 - Math.exp(-k * Math.max(0, s));
        return [e * R, sink * (Math.max(0, s) - e / k)];
      };
    // Flat ends, so the pieces of a trail meet without a bead between them.
    g.lineCap = "butt";
    let [m0, d0] = at(a - p.trail);
    for (let b = 0; b < BANDS; b++) {
      const s0 = a - p.trail * (1 - b / BANDS),
        s1 = a - p.trail * (1 - (b + 1) / BANDS),
        [m1, d1] = at(s1);
      if (s1 > 0 && s0 < p.until - p.from) {
        const q = (b + 1) / BANDS;
        g.beginPath();
        for (const s of p.s) {
          if (s0 >= s.end) continue;
          const X = x + s.bx * r,
            Y = y + s.by * r;
          g.moveTo(X + s.dx * m0, Y + s.dy * m0 + d0);
          g.lineTo(X + s.dx * m1, Y + s.dy * m1 + d1);
        }
        g.globalAlpha = live * (0.14 + 0.86 * q ** 1.5);
        g.strokeStyle = `rgb(${hue})`;
        g.lineWidth = unit * p.w * (0.45 + 0.75 * q);
        g.stroke();
        // White-hot just behind the tip.
        if (b === BANDS - 1) {
          g.globalAlpha = live * 0.5;
          g.strokeStyle = "#fffaf0";
          g.lineWidth = unit * p.w * 0.5;
          g.stroke();
        }
      }
      m0 = m1;
      d0 = d1;
    }
    if (A < p.until) {
      const tip = dot(hue),
        h = unit * p.head * 5.4 * (1 - 0.35 * clamp(a / p.span, 0, 1));
      for (const s of p.s) {
        if (a >= s.end) continue;
        // Towards the end they flicker.
        const f = a / s.end;
        g.globalAlpha =
          live * (f > 0.55 ? 0.45 + 0.55 * Math.sin(a * 46 + s.tw) : 1) ** 2;
        g.drawImage(
          tip,
          x + s.bx * r + s.dx * m0 - h,
          y + s.by * r + s.dy * m0 + d0 - h,
          h * 2,
          h * 2,
        );
      }
    }
    // Glitter left hanging in the trails.
    if (p.glitter) {
      const tip = dot("255,232,186");
      p.s.forEach((s, i) => {
        const u = (i * 0.618 + a * 2.3) % 1,
          back = a - p.trail * u;
        if (back < 0.1 || back > s.end) return;
        const [m, d] = at(back),
          h = unit * 3.4 * (1 - u);
        g.globalAlpha = live * (1 - u) * 0.9;
        g.drawImage(tip, x + s.dx * m - h, y + s.dy * m + d - h, h * 2, h * 2);
      });
    }
  }
  return {
    x,
    y,
    r,
    rgb,
    life: over,
    light,
    draw(g, a, dim = 1) {
      if (a < 0 || a > over) return;
      const L = light(a);
      if (haze) {
        // Smoke, lit by the sparks.
        g.globalCompositeOperation = "source-over";
        const puff = lightOf(blend(parts[0].c, "#8fb0a8", 0.55));
        for (const [u, v, s] of haze) {
          const z = r * s * (0.5 + 0.7 * easeOut(clamp(a / over, 0, 1)));
          g.globalAlpha = 0.13 * dim * clamp(a * 5, 0, 1) * (1 - a / over);
          g.drawImage(
            puff,
            x + u * r + a * r * 0.1 - z,
            y + v * r - z,
            z * 2,
            z * 2,
          );
        }
      }
      g.globalCompositeOperation = "lighter";
      const z = r * 1.75;
      g.globalAlpha = 0.36 * L * dim;
      g.drawImage(lightOf(rgb), x - z, y - z, z * 2, z * 2);
      if (a < 0.2) {
        const f = r * (0.2 + 1.5 * a);
        g.globalAlpha = dim * (1 - a / 0.2);
        g.drawImage(dot(rgb), x - f, y - f, f * 2, f * 2);
      }
      for (const p of parts) part(g, p, a, dim);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    },
  };
}

/* ---------- a rocket on its way up ---------- */

/**
 * From below up to x, y, from go to at (ms). way: how it climbs. draw(g, t) also lets
 * the last of the trail go out after the burst.
 */
export function rocket({
  x,
  y,
  foot,
  go,
  at,
  size,
  way = "straight",
  rgb = "255,226,170",
}) {
  const lean = rnd(-0.05, 0.05) * (foot - y),
    side = pick([-1, 1]) * (foot - y),
    ph = rnd(0, TAU);
  const path = (t) => {
    const q = clamp((t - go) / (at - go), 0, 1),
      e = 1 - (1 - q) ** 1.9,
      off =
        way === "arc"
          ? side * 0.3 * (1 - e) ** 1.4
          : way === "twist"
            ? Math.sin(q * 15 + ph) * size * 2.6 * (1 - q * 0.9) +
              lean * (1 - e)
            : lean * (1 - e);
    return [x + off, foot + (y - foot) * e];
  };
  const TAIL = 330,
    N = 12,
    sparks = Array.from({ length: 46 }, (_, i) => ({
      t0: lerp(go, at, (i + rnd(0, 1)) / 46),
      vx: rnd(-1, 1),
      vy: rnd(0.2, 1),
      life: rnd(220, 520),
      s: rnd(0.3, 1),
    }));
  return {
    draw(g, t) {
      if (t < go || t > at + 520) return;
      g.globalCompositeOperation = "lighter";
      g.lineCap = "round";
      g.strokeStyle = `rgb(${rgb})`;
      let [px, py] = path(t - TAIL);
      for (let i = 1; i <= N; i++) {
        const s = t - TAIL * (1 - i / N);
        if (s - TAIL / N > at) break;
        const [X, Y] = path(s);
        g.globalAlpha = 0.62 * (i / N) ** 2;
        g.lineWidth = size * (0.25 + 0.75 * (i / N));
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(X, Y);
        g.stroke();
        px = X;
        py = Y;
      }
      const tip = dot("255,214,150");
      for (const q of sparks) {
        const a = t - q.t0,
          f = a / q.life;
        if (a < 0 || f >= 1) continue;
        const [X, Y] = path(q.t0),
          h = size * 2.1 * q.s * (1 - f * 0.6);
        g.globalAlpha = (1 - f) * 0.85;
        g.drawImage(
          tip,
          X + (q.vx * size * a) / 60 - h,
          Y + size * 6 * (q.vy * f + f * f) - h,
          h * 2,
          h * 2,
        );
      }
      if (t < at) {
        const [X, Y] = path(t),
          h = size * (6 + Math.sin(t / 19));
        g.globalAlpha = 1;
        g.drawImage(dot(rgb), X - h, Y - h, h * 2, h * 2);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    },
  };
}

/* ---------- the village ---------- */

function sky(g, W, H) {
  const q = g.createLinearGradient(0, 0, 0, H);
  for (const [o, c] of [
    [0, "#041417"],
    [0.45, "#082521"],
    [0.78, "#11403a"],
    [1, "#1f5a4d"],
  ])
    q.addColorStop(o, c);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i++) {
    const y = rnd(0, 0.8) ** 1.3 * H,
      r = H * rnd(0.0007, 0.0021);
    g.globalAlpha = rnd(0.25, 0.9) * (1 - (y / H) * 0.8);
    g.fillStyle = pick(["#fff7e2", "#dcefff", "#ffffff"]);
    g.beginPath();
    g.arc(rnd(0, W), y, r, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

// The roofs, trees and snow along the foot of the stage, h high. Everything is painted twice:
// once as it looks at night, and once as how much light it takes (white: all of it).
function village(W, H, h, k) {
  const s = sheet(W, h, k),
    m = sheet(W, h, k * 0.5);
  const both = (path, fill, take) => {
    for (const [g, c] of [
      [s.g, fill],
      [m.g, null],
    ]) {
      g.beginPath();
      path(g);
      if (c) {
        g.fillStyle = c;
        g.fill();
      } else {
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = "#000";
        g.fill();
        g.globalCompositeOperation = "source-over";
        g.fillStyle = `rgba(255,255,255,${take})`;
        g.fill();
      }
    }
  };
  const shade = (y0, y1, a, b) => {
    const q = s.g.createLinearGradient(0, y0, 0, y1);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    return q;
  };
  const u = H * 0.01,
    SNOW = ["#9fbdb8", "#567f7b"];
  const hill = (base, amp, ph, a, b, take) =>
    both(
      (g) => {
        g.moveTo(0, h);
        for (let i = 0; i <= 60; i++) {
          const x = (i / 60) * W,
            z = x / H;
          g.lineTo(
            x,
            base +
              amp *
                (Math.sin(z * 2.1 + ph) * 0.6 +
                  Math.sin(z * 4.7 + ph * 2) * 0.4),
          );
        }
        g.lineTo(W, h);
      },
      shade(base - amp, base + amp + h * 0.25, a, b),
      take,
    );
  const tree = (x, foot, t, dark = 1) => {
    for (let i = 0; i < 4; i++) {
      const top = foot - t + i * t * 0.19,
        w = t * (0.15 + i * 0.075),
        low = top + t * 0.36;
      both(
        (g) => {
          g.moveTo(x, top);
          g.quadraticCurveTo(x + w * 0.4, low - t * 0.1, x + w, low);
          g.quadraticCurveTo(x, low + t * 0.05, x - w, low);
          g.quadraticCurveTo(x - w * 0.4, low - t * 0.1, x, top);
        },
        dark ? "#0c2e28" : "#16443a",
        0.16,
      );
      // Snow lying on each tier.
      both(
        (g) => {
          g.moveTo(x, top);
          g.quadraticCurveTo(
            x + w * 0.4,
            low - t * 0.1,
            x + w * 0.9,
            low - t * 0.015,
          );
          g.quadraticCurveTo(
            x + w * 0.45,
            low - t * 0.07,
            x + w * 0.15,
            low - t * 0.05,
          );
          g.quadraticCurveTo(
            x - w * 0.15,
            low - t * 0.13,
            x - w * 0.5,
            low - t * 0.055,
          );
          g.quadraticCurveTo(x - w * 0.3, low - t * 0.15, x, top);
        },
        "#7fa39e",
        0.85,
      );
    }
  };
  const pane = (x, y, w, t, round) => {
    const g = s.g;
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.34;
    g.drawImage(
      lightOf("255,196,112"),
      x - w * 2.4,
      y - t * 1.2,
      w * 5.8,
      t * 3.4,
    );
    g.restore();
    const shape = (g) =>
      round
        ? g.roundRect(x, y, w, t, [w / 2, w / 2, 0, 0])
        : g.rect(x, y, w, t);
    both(shape, shade(y, y + t, "#ffe0a0", "#f0a75a"), 0);
    g.strokeStyle = "#3a2a22";
    g.lineWidth = Math.max(0.7, w * 0.11);
    g.beginPath();
    g.moveTo(x + w / 2, y);
    g.lineTo(x + w / 2, y + t);
    g.moveTo(x, y + t * 0.52);
    g.lineTo(x + w, y + t * 0.52);
    g.stroke();
  };
  // A house seen from the gable end, or from its long side.
  const house = (x, foot, w, wall, front) => {
    const t = w * (front ? 0.62 : 0.46),
      rise = w * (front ? 0.52 : 0.4),
      top = foot - t,
      eave = w * 0.09;
    if (Math.random() < 0.8) {
      const cx = x + w * (front ? 0.72 : 0.78);
      both(
        (g) => g.rect(cx, top - rise * 0.95, w * 0.1, rise * 0.8),
        "#3b3331",
        0.2,
      );
      both(
        (g) =>
          g.roundRect(
            cx - w * 0.015,
            top - rise * 1.01,
            w * 0.13,
            w * 0.05,
            w * 0.02,
          ),
        SNOW[0],
        1,
      );
    }
    both(
      (g) => {
        g.moveTo(x, foot);
        g.lineTo(x, top);
        if (front) g.lineTo(x + w / 2, top - rise);
        g.lineTo(x + w, top);
        g.lineTo(x + w, foot);
      },
      shade(top - rise, foot, wall[0], wall[1]),
      0.22,
    );
    if (front) {
      // Snow along both slopes, thick and soft at the eaves.
      both(
        (g) => {
          const d = w * 0.11;
          g.moveTo(x - eave, top + eave * 0.75);
          g.lineTo(x + w / 2, top - rise - d);
          g.lineTo(x + w + eave, top + eave * 0.75);
          g.quadraticCurveTo(
            x + w + eave * 0.6,
            top + eave * 1.8,
            x + w - eave * 0.1,
            top + eave * 0.7,
          );
          g.lineTo(x + w / 2, top - rise + d * 0.45);
          g.lineTo(x + eave * 0.1, top + eave * 0.7);
          g.quadraticCurveTo(
            x - eave * 0.6,
            top + eave * 1.8,
            x - eave,
            top + eave * 0.75,
          );
        },
        shade(top - rise, top + eave, SNOW[0], SNOW[1]),
        1,
      );
      pane(x + w * 0.4, top - rise * 0.32, w * 0.2, w * 0.2, true);
      pane(x + w * 0.16, top + t * 0.3, w * 0.2, w * 0.24);
      pane(x + w * 0.64, top + t * 0.3, w * 0.2, w * 0.24);
    } else {
      both(
        (g) => {
          g.moveTo(x - eave, top + eave * 0.6);
          g.lineTo(x + w * 0.12, top - rise);
          g.quadraticCurveTo(
            x + w / 2,
            top - rise - w * 0.05,
            x + w * 0.88,
            top - rise,
          );
          g.lineTo(x + w + eave, top + eave * 0.6);
          for (let i = 6; i >= 0; i--) {
            const X = x - eave + ((w + eave * 2) * i) / 6;
            if (i < 6)
              g.quadraticCurveTo(
                X + (w + eave * 2) / 12,
                top + eave * (1.2 + 0.7 * (i % 2)),
                X,
                top + eave * 0.7,
              );
          }
        },
        shade(top - rise, top + eave, SNOW[0], SNOW[1]),
        1,
      );
      for (const q of [0.12, 0.42, 0.72])
        pane(x + w * q, top + t * 0.38, w * 0.16, w * 0.2);
    }
  };
  const church = (x, foot, w) => {
    house(x + w * 0.42, foot, w, ["#3d5450", "#2a3f3c"], false);
    const tw = w * 0.4,
      t = w * 0.98,
      top = foot - t,
      rise = w * 0.72;
    both(
      (g) => g.rect(x, top, tw, t),
      shade(top, foot, "#4a625d", "#2e4541"),
      0.3,
    );
    both(
      (g) => {
        g.moveTo(x - tw * 0.14, top + tw * 0.08);
        g.quadraticCurveTo(
          x + tw * 0.3,
          top - tw * 0.2,
          x + tw / 2,
          top - rise,
        );
        g.quadraticCurveTo(
          x + tw * 0.7,
          top - tw * 0.2,
          x + tw * 1.14,
          top + tw * 0.08,
        );
        g.quadraticCurveTo(
          x + tw * 0.8,
          top + tw * 0.2,
          x + tw / 2,
          top + tw * 0.08,
        );
        g.quadraticCurveTo(
          x + tw * 0.2,
          top + tw * 0.2,
          x - tw * 0.14,
          top + tw * 0.08,
        );
      },
      shade(top - rise, top, SNOW[0], SNOW[1]),
      1,
    );
    // The cross on the spire.
    for (const r of [
      [x + tw / 2 - w * 0.012, top - rise - w * 0.15, w * 0.024, w * 0.17],
      [x + tw / 2 - w * 0.045, top - rise - w * 0.11, w * 0.09, w * 0.024],
    ])
      both((g) => g.rect(...r), "#e6cd96", 0.6);
    pane(x + tw * 0.34, top + tw * 0.38, tw * 0.32, tw * 0.62, true);
    pane(x + tw * 0.34, top + tw * 1.4, tw * 0.32, tw * 0.5, true);
  };

  hill(h * 0.5, h * 0.1, rnd(0, 6), "#33605a", "#1d4640", 0.5);
  for (let x = rnd(0, 4) * u; x < W; x += u * rnd(3, 8))
    if (Math.random() < 0.7) tree(x, h * rnd(0.52, 0.62), u * rnd(5, 9), 0);
  const WALLS = mixUp([
    ["#4d3a38", "#33282a"],
    ["#3c4c50", "#27353b"],
    ["#55493a", "#38312a"],
    ["#2f4b45", "#1f3530"],
  ]);
  const foot = h * 0.86,
    cw = u * 15,
    // The church stands to one side, clear of the middle.
    cx = W * pick([rnd(0.1, 0.2), rnd(0.72, 0.82)]);
  let i = 0;
  for (let x = -u * rnd(2, 6); x < W;) {
    const w = u * rnd(9.5, 13.5);
    if (x + w > cx - u * 2 && x < cx + cw * 1.5) {
      church(cx, foot, cw);
      x = cx + cw * 1.56;
      continue;
    }
    house(x, foot - u * rnd(0, 1.4), w, WALLS[i++ % 4], Math.random() < 0.55);
    x += w + u * rnd(2, 3.4);
    if (Math.random() < 0.6) {
      tree(x + u * 1.4, foot + u, u * rnd(8, 13));
      x += u * 4.4;
    }
  }
  hill(h * 0.86, h * 0.035, rnd(0, 6), "#8eb0ab", "#4a7571", 1);
  for (let x = u * rnd(0, 8); x < W; x += u * rnd(16, 34))
    tree(x, h * rnd(0.98, 1.06), u * rnd(8, 14));
  return { town: s, mask: m };
}

/* ---------- the scene ---------- */

// No orange or bright yellow: those could be a wristband's colour.
const HUES = [
  "#ff6f7d",
  "#63e0a4",
  "#7fc4ff",
  "#c79bff",
  "#ff9ed0",
  "#8ff0e6",
  "#fff0d0",
];

/** Points spread over the figures of a number, half of them along the edges, in the
    pixels of root. */
function grains(root, el, n) {
  const cs = getComputedStyle(el),
    b = root.getBoundingClientRect(),
    node = el.firstChild,
    size = parseFloat(cs.fontSize),
    out = [];
  const text = node.textContent;
  for (let i = 0; i < text.length; i++) {
    const r = document.createRange();
    r.setStart(node, i);
    r.setEnd(node, i + 1);
    const c = r.getBoundingClientRect(),
      s = sheet(size * 1.1, size * 1.6, 0.5 + 40 / size),
      { g, cv } = s,
      k = cv.width / s.w;
    g.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    g.textAlign = "center";
    const up = g.measureText(text[i]).fontBoundingBoxAscent;
    g.fillText(text[i], s.w / 2, up);
    const {
        data,
        width: w,
        height: h,
      } = g.getImageData(0, 0, cv.width, cv.height),
      on = (x, y) =>
        x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 120,
      edge = [],
      fill = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (on(x, y))
          (on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1)
            ? fill
            : edge
          ).push([x, y]);
    const take = (list, m, rim) =>
      mixUp(list)
        .slice(0, m)
        .forEach(([x, y]) =>
          out.push({
            x: c.left - b.left + c.width / 2 - s.w / 2 + (x + rnd(0, 1)) / k,
            y: c.top - b.top + (y + rnd(0, 1)) / k,
            i,
            rim,
          }),
        );
    take(edge, Math.round((n / text.length) * 0.55), true);
    take(fill, Math.round((n / text.length) * 0.45), false);
  }
  return out;
}

/**
 * numbers: { x, y, size, at, r, card(el) }: the middle and font size of each, when its shell
 * bursts (ms), how wide, and what makes its element. more: other shells, { x, y, r, at }, that
 * only light the sky. pace: 1 at full length, less when the show has to be shorter.
 */
export function fireworkNight({ root, W, H, numbers, more, pace }) {
  const st = stage(root, W, H),
    back = st.still(),
    air = st.live();
  sky(back.g, W, H);
  const h = H * 0.3,
    { town, mask } = village(W, H, h, st.k),
    ground = document.createElement("div"),
    glow = sheet(W, h, st.k * 0.5);
  ground.className = "fw-town";
  ground.style.cssText = `position:absolute;left:0;bottom:0;width:${W}px;height:${h}px`;
  for (const { cv } of [town, glow]) {
    cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${h}px`;
    ground.append(cv);
  }
  const inks = document.createElement("div");
  inks.className = "fw-inks";
  root.append(ground, inks);

  // Alone in the sky it is one of the full ones, not the ring.
  const grand = mixUp(GRAND.slice(0, numbers.length > 1 ? 5 : 4)),
    types = mixUp([...TYPES]),
    hues = mixUp([...HUES]),
    ways = mixUp(["straight", "arc", "twist"]),
    foot = H - h * 0.45,
    RISE = 760 * pace;
  // From the burst: the sparks turn back, and the figures take light.
  const TURN = 170 * pace,
    GATHER = 400 * pace,
    LIT = TURN + GATHER;

  const small = more.map((o, i) => {
    const c1 = hues[(i + 2) % hues.length];
    return {
      at: o.at,
      dim: o.dim ?? 0.8,
      sh: shell({
        ...o,
        type: types[(i + 3) % types.length],
        c1,
        c2: hues[(i + 4) % hues.length],
        life: 1 * pace,
      }),
      ro: rocket({
        x: o.x,
        y: o.y,
        foot,
        go: o.at - RISE * 0.8,
        at: o.at,
        size: H * 0.0035,
        way: ways[(i + 1) % 3],
      }),
    };
  });
  const main = numbers.map((o, i) => {
    const el = document.createElement("div");
    el.className = "fw-num";
    el.style.cssText = `left:${o.x}px;top:${o.y}px`;
    inks.append(el);
    const card = o.card(el),
      c1 = hues[i % hues.length],
      dust = grains(root, card, o.size > H * 0.24 ? 460 : 270);
    card.style.opacity = 0;
    const fly = mixUp(ball(dust.length, 0.35));
    dust.forEach((q, j) => {
      const f = fly[j];
      Object.assign(q, {
        dx: f.dx * o.r * 0.72,
        dy: f.dy * o.r * 0.72,
        // From left to right, though not in step.
        late:
          clamp((q.x - o.x) / (o.size * 2.2) + 0.5, 0, 1) * 0.34 + rnd(0, 0.16),
        bend: rnd(-0.22, 0.22),
        ph: rnd(0, TAU),
        s: rnd(0.7, 1.25),
        vx: rnd(-1, 1),
        vy: rnd(-0.6, 0.5),
      });
    });
    return {
      ...o,
      card,
      dust,
      lit: false,
      w: card.offsetWidth,
      sh: shell({
        x: o.x,
        y: o.y,
        r: o.r,
        type: grand[i],
        c1,
        c2: hues[(i + 1) % hues.length],
        life: 1.2 * pace,
        quick: 1.5 / pace,
      }),
      ro: rocket({
        x: o.x,
        y: o.y,
        foot,
        go: o.at - RISE,
        at: o.at,
        size: H * 0.0055,
        way: ways[i % 3],
      }),
      rgb: blend(grand[i] === "willow" ? GOLD : c1, "#ffffff", 0.12),
    };
  });
  const flakes = Array.from({ length: 46 }, () => ({
    x: rnd(0, W),
    y: rnd(0, H),
    s: rnd(0.4, 1),
    ph: rnd(0, TAU),
  }));
  const shadow = lightOf("0,0,0");
  // Where a grain is a ms after the burst.
  const place = (o, q, a) => {
    const s = Math.max(0, a) / 1000 / pace,
      e = 1 - Math.exp(-6.5 * s),
      bx = o.x + q.dx * e,
      by = o.y + q.dy * e + o.r * 0.12 * s * s,
      u = easeInOut(
        clamp((a - TURN - q.late * GATHER * 0.8) / (GATHER * 0.6), 0, 1),
      ),
      b = Math.sin(Math.PI * u) * q.bend;
    return [
      lerp(bx, q.x, u) + (q.y - by) * b,
      lerp(by, q.y, u) - (q.x - bx) * b,
      u,
    ];
  };

  function dustOf(g, o, t, gone) {
    const a = t - o.at;
    if (a < 0) return;
    g.globalCompositeOperation = "lighter";
    const cool = clamp((a - LIT) / 240, 0, 1),
      R = Math.max(1.1, o.size * 0.017),
      P = o.dust.map((q) => place(o, q, a));
    // The way each has just come, while they fly.
    // Few of them show in the burst itself; the rest take light as they turn back.
    const wake = clamp((a - TURN * 0.7) / (GATHER * 0.5), 0, 1);
    if (cool < 1) {
      g.beginPath();
      o.dust.forEach((q, i) => {
        const [x, y] = place(o, q, a - 24);
        g.moveTo(x, y);
        g.lineTo(P[i][0], P[i][1]);
      });
      g.lineCap = "round";
      g.lineWidth = R * 0.6;
      g.strokeStyle = `rgb(${o.rgb})`;
      g.globalAlpha = 0.5 * wake * (1 - cool);
      g.stroke();
    }
    const tip = dot(o.rgb),
      white = dot("255,240,214");
    o.dust.forEach((q, i) => {
      // Once the figures burn, only the sparks round their edge stay, twinkling.
      if (cool >= 1 && !q.rim) return;
      let [x, y, u] = P[i],
        r = R * q.s * lerp(1.5, 2.5, wake),
        al = lerp(i % 5 ? 0 : 0.8, 1, wake);
      const tw = 0.5 + 0.5 * Math.sin(t / 74 + q.ph);
      if (cool > 0) {
        al = q.rim ? lerp(1, tw ** 5, cool) : 1 - cool;
        r *= q.rim ? lerp(1, 0.5 + 0.45 * tw, cool) : 1;
      }
      if (gone > 0) {
        // The number leaves: they drop away, glittering.
        const f = clamp(gone * 1.25 - q.late * 0.5, 0, 1);
        x += q.vx * o.size * 0.5 * f;
        y += (q.vy * f + 1.5 * f * f) * o.size * 0.6;
        al *= 1 - f;
      }
      g.globalAlpha = al;
      g.drawImage(u > 0.96 && i % 3 ? white : tip, x - r, y - r, r * 2, r * 2);
    });
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }

  let last = 0;
  function step(t, dt, gone = 0) {
    last = t;
    const { g } = air;
    air.begin(t, dt);
    // A little over: the canvas ends on part of a pixel.
    g.clearRect(0, 0, W + 2, H + 2);
    const all = [...small, ...main];
    for (const o of small) {
      o.ro.draw(g, t);
      o.sh.draw(g, (t - o.at) / 1000, o.dim * (1 - gone));
    }
    for (const o of main) {
      o.ro.draw(g, t);
      o.sh.draw(g, (t - o.at) / 1000, 1 - gone);
    }
    for (const o of main) {
      // The sky darkens behind the figures so they stay clear.
      const q = clamp((t - o.at - TURN) / GATHER, 0, 1) * (1 - gone);
      if (q > 0) {
        g.globalCompositeOperation = "destination-out";
        g.globalAlpha = 0.8 * q;
        const sw = o.w * 0.86,
          sh = o.size * 0.95;
        g.drawImage(shadow, o.x - sw, o.y - sh, sw * 2, sh * 2);
        g.globalAlpha = 1;
      }
    }
    for (const o of main) {
      dustOf(g, o, t, gone);
      if (!o.lit && t >= o.at + LIT * 0.86) {
        o.lit = true;
        o.card.animate(
          [
            { opacity: 0, color: "#ffffff" },
            { opacity: 1, color: "#ffffff", offset: 0.4 },
            { opacity: 1 },
          ],
          { duration: 330 * pace, easing: "ease-out" },
        );
        o.card.style.opacity = 1;
      }
    }

    /* snow in the air */
    g.fillStyle = "#e6f2ee";
    for (const f of flakes) {
      const y = (f.y + (t / 1000) * H * 0.07 * f.s) % H,
        x = f.x + Math.sin(t / 900 + f.ph) * H * 0.012;
      g.globalAlpha = 0.5 * f.s * (1 - gone);
      g.beginPath();
      g.arc(x, y, H * 0.0023 * f.s, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    /* the bursts light the roofs */
    const L = glow.g;
    L.globalCompositeOperation = "source-over";
    L.clearRect(0, 0, W + 2, h + 2);
    L.globalCompositeOperation = "lighter";
    for (const o of all) {
      const b = o.sh.light((t - o.at) / 1000) * (o.dim ?? 1);
      if (b <= 0.01) continue;
      const w = W * (0.2 + o.sh.r / H) + H * 0.3;
      L.globalAlpha = Math.min(1, b * (0.7 + o.sh.r / H));
      L.drawImage(lightOf(o.sh.rgb), o.sh.x - w, -h * 1.05, w * 2, h * 2.9);
    }
    L.globalAlpha = 1;
    L.globalCompositeOperation = "destination-in";
    L.drawImage(mask.cv, 0, 0, W, h);
  }

  // The camera looks up, away from the roofs, and the night thins out.
  root.lookUp = (ms) => {
    const born = performance.now(),
      from = last;
    let then = born;
    ground.animate(
      [{ transform: "none" }, { transform: `translateY(${h * 1.1}px)` }],
      {
        duration: ms * 0.62,
        easing: "cubic-bezier(.5,0,.8,.6)",
        fill: "forwards",
      },
    );
    const loop = (now) => {
      const a = Math.max(0, now - born);
      if (!root.isConnected || a > ms) return;
      step(from + a, Math.max(0, now - then), clamp(a / (ms * 0.85), 0, 1));
      then = now;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
  return { step };
}
