// The sparkler scenes ("sparkler", single and group): a snowy fir wood at night, and a number
// that catches fire in the air. Each figure takes at one point, the fire runs along it both
// ways, and all of it burns like a sparkler: a white-hot line with fine sparks standing off it,
// which cools into the number. The wood lights up round it. What follows the scene is in
// sparkTrace.js.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  rnd,
  sheet,
  stage,
  TAU,
} from "./paintKit.js";

const lerp = (a, b, q) => a + (b - a) * q;
const lin = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};

/* ---------- the strokes ---------- */

// One-stroke figures in a 60 x 100 box, written the way a hand writes them. Each is fitted to
// its figure in the number's own type, so the light settles into the figure it has drawn.
const PEN = {
  0: "M30 4 C10 4 4 26 4 50 C4 74 10 96 30 96 C50 96 56 74 56 50 C56 26 50 4 30 4",
  1: "M8 26 L38 5 L38 96",
  2: "M6 27 C7 12 17 4 30 4 C45 4 54 13 54 27 C54 38 47 47 38 56 L6 94 L56 94",
  3: "M7 6 L52 6 L27 40 C44 40 55 51 55 67 C55 85 44 96 29 96 C17 96 8 90 4 79",
  4: "M38 5 L5 74 L57 74 M45 46 L45 96",
  5: "M51 6 L14 6 L9 47 C15 41 22 38 30 38 C46 38 56 50 56 66 C56 84 45 96 29 96 C17 96 8 90 4 80",
  6: "M41 5 L13 44 C7 53 4 59 4 67 C4 84 15 96 30 96 C45 96 56 84 56 67 C56 51 45 40 30 40 C22 40 16 43 11 48",
  7: "M4 6 L55 6 L22 96",
  8: "M30 47 C17 47 9 38 9 26 C9 13 18 4 30 4 C42 4 51 13 51 26 C51 38 43 47 30 47 C14 47 4 57 4 71 C4 86 15 96 30 96 C45 96 56 86 56 71 C56 57 46 47 30 47",
  9: "M49 52 C44 57 38 60 30 60 C15 60 4 49 4 33 C4 16 15 4 30 4 C45 4 56 16 56 33 C56 41 53 47 47 56 L19 95",
};
const STEM = 0.15; // the thickness of a figure, in its em
const PER = 90; // points along a figure

/** Points along a path of one or more strokes, evenly spaced. */
function sample(d) {
  const parts = d.split(/(?=M)/).map((path) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", "path");
    e.setAttribute("d", path);
    return e;
  });
  const all = parts.reduce((s, e) => s + e.getTotalLength(), 0),
    pts = [];
  parts.forEach((e, j) => {
    const len = e.getTotalLength(),
      n = Math.max(8, Math.round((PER * len) / all));
    for (let i = 0; i <= n; i++) {
      const p = e.getPointAtLength((i / n) * len);
      // lift: there is no line between the strokes of a figure.
      pts.push([p.x, p.y, j > 0 && i === 0]);
    }
  });
  return pts;
}
const plans = {};
/** Points along a figure's stroke and the box they fill. */
function planOf(d) {
  if (plans[d]) return plans[d];
  const pts = sample(PEN[d] ?? PEN[0]),
    xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  return (plans[d] = {
    pts,
    x0: Math.min(...xs),
    x1: Math.max(...xs),
    y0: Math.min(...ys),
    y1: Math.max(...ys),
  });
}
// A line through pts that knows how far along each of them is.
function measured(pts) {
  let len = 0;
  const at = pts.map(([x, y], j) => {
    if (j) len += Math.hypot(x - pts[j - 1][0], y - pts[j - 1][1]);
    return len;
  });
  return { pts, at, len };
}
/** A path as such a line, each point put in place by to(x, y). */
export const lineOf = (d, to) =>
  measured(sample(d).map(([x, y, lift]) => [...to(x, y), lift]));

/** The strokes of a number, laid over the figures of the card that shows it. */
export function strokesOf(card, text, F, box) {
  const m = sheet(1, 1, 1).g;
  m.font = `800 ${F}px Manrope, "Noto Sans Thai", sans-serif`;
  const range = document.createRange(),
    node = card.firstChild,
    R = card.getBoundingClientRect(),
    font = m.measureText("0"),
    line = parseFloat(getComputedStyle(card).paddingTop),
    // The baseline: the type sits in the middle of a line 1.1 em high.
    base =
      R.top -
      box.top +
      line +
      (1.1 * F - font.fontBoundingBoxAscent - font.fontBoundingBoxDescent) / 2 +
      font.fontBoundingBoxAscent;
  return [...text].map((ch, i) => {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const r = range.getBoundingClientRect(),
      q = m.measureText(ch),
      mid = r.left - box.left + (r.width - 0.015 * F) / 2,
      half = (q.actualBoundingBoxLeft + q.actualBoundingBoxRight) / 2,
      in_ = (STEM * F) / 2,
      p = planOf(ch),
      X0 = mid - half + in_,
      X1 = mid + half - in_,
      Y0 = base - q.actualBoundingBoxAscent + in_ * 0.92,
      Y1 = base + q.actualBoundingBoxDescent - in_ * 0.92,
      pts = p.pts.map(([x, y, lift]) => [
        lerp(X0, X1, (x - p.x0) / (p.x1 - p.x0 || 1)),
        lerp(Y0, Y1, (y - p.y0) / (p.y1 - p.y0 || 1)),
        lift,
      ]);
    return measured(pts);
  });
}
export function along(s, f) {
  const d = clamp(f, 0, 1) * s.len;
  let j = 1;
  while (j < s.at.length - 1 && s.at[j] < d) j++;
  const q = clamp((d - s.at[j - 1]) / (s.at[j] - s.at[j - 1] || 1), 0, 1),
    a = s.pts[j - 1],
    b = s.pts[j];
  return { x: lerp(a[0], b[0], q), y: lerp(a[1], b[1], q), j, dark: b[2] };
}

/* ---------- the wood ---------- */

function plantWood(W, H) {
  const bulbs = Math.round((W / H) * 17);
  const row = (y, h0, h1, gap) => {
    const out = [];
    for (
      let x = -H * 0.1;
      x < W + H * 0.1;
      x += H * rnd(gap * 0.6, gap * 1.3)
    ) {
      // Taller to the sides, so the middle of the sky stays open.
      const side = Math.abs(x / W - 0.5) * 2;
      out.push({
        x,
        y: H * (y + rnd(-0.01, 0.015)),
        h: H * lerp(h0, h1, side ** 1.5) * rnd(0.8, 1.12),
        ph: rnd(0, 9),
      });
    }
    return mixUp(out);
  };
  return {
    far: row(0.8, 0.2, 0.36, 0.09),
    mid: row(0.85, 0.2, 0.62, 0.19),
    near: [
      { x: W * rnd(-0.02, 0.03), y: H * 1.02, h: H * 1.02, ph: 2 },
      { x: W * rnd(0.97, 1.02), y: H * 1.03, h: H * 0.94, ph: 5 },
    ],
    lights: [
      [0.3, 0.24, 0.12],
      [0.5, 0.46, 0.07],
    ].flatMap(([a, b, sag], j) =>
      Array.from({ length: bulbs }, (_, i) => {
        const q = (i + 0.5) / bulbs;
        return {
          x: W * q,
          y:
            H * (lerp(a, b, q) + sag * Math.sin(Math.PI * ((q * 3) % 1))) +
            rnd(-1, 1) * H * 0.004,
          r: H * (j ? 0.006 : 0.009) * rnd(0.75, 1.25),
          c: ["#f0dcae", "#cfe0cd", "#e9d3bd", "#bfd6d6"][(i + j) % 4],
          a: rnd(0.24, 0.5) * (j ? 0.7 : 1),
        };
      }),
    ),
    stars: Array.from({ length: Math.round((W / H) * 40) }, () => [
      rnd(0, W),
      rnd(0, H * 0.45),
      H * rnd(0.001, 0.0026),
      rnd(0.15, 0.6),
    ]),
  };
}

// A fir with snow lying on its boughs, standing at x, y.
function snowFir(g, { x, y, h, ph }, body, shade, snow) {
  const tiers = 7;
  for (let i = tiers - 1; i >= 0; i--) {
    const top = y - h + (h * 0.86 * i) / tiers,
      low = top + h * (0.17 + 0.014 * i),
      w = h * (0.045 + 0.036 * i),
      tip = (s, v) => x + s * w * (1 + 0.09 * Math.sin(ph + i * 2.1 + s)) + v;
    const edge = (k, dy) => {
      g.beginPath();
      g.moveTo(x, top - h * 0.03);
      g.quadraticCurveTo(x + w * 0.3 * k, lerp(top, low, 0.62), tip(k, 0), low);
      for (let j = 1; j <= 4; j++)
        g.quadraticCurveTo(
          lerp(tip(k, 0), tip(-k, 0), (j - 0.5) / 4),
          low - h * 0.035 * dy,
          lerp(tip(k, 0), tip(-k, 0), j / 4),
          low + (j === 2 ? h * 0.012 : 0),
        );
      g.quadraticCurveTo(
        x - w * 0.3 * k,
        lerp(top, low, 0.62),
        x,
        top - h * 0.03,
      );
    };
    edge(1, 1);
    g.fillStyle = lin(g, x - w, 0, x + w, 0, [
      [0, body],
      [1, shade],
    ]);
    g.fill();
    // Snow on both slopes, in uneven patches.
    g.fillStyle = snow;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(x, top - h * 0.03);
      g.quadraticCurveTo(x + w * 0.3 * s, lerp(top, low, 0.62), tip(s, 0), low);
      g.quadraticCurveTo(
        x + w * 0.62 * s,
        low - h * 0.012,
        x + w * 0.5 * s,
        lerp(top, low, 0.86),
      );
      g.quadraticCurveTo(
        x + w * 0.34 * s,
        lerp(top, low, 0.95),
        x + w * 0.22 * s,
        lerp(top, low, 0.62),
      );
      g.quadraticCurveTo(
        x + w * 0.1 * s,
        lerp(top, low, 0.6),
        x,
        top - h * 0.03,
      );
      g.fill();
    }
  }
}

const COLD = {
  sky: ["#020a09", "#061b17", "#12392f"],
  far: ["#0d2f27", "#0a2720", "#28544833"],
  mid: ["#0a2720", "#061a15", "#41706199"],
  near: ["#051510", "#030e0b", "#2c55497a"],
  snow: ["#3b6d5e", "#1b4336", "#0b231c"],
};
// The same wood with the fire's light on it.
const WARM = {
  sky: ["#1a1206", "#33230d", "#5b401b"],
  far: ["#59431f", "#463417", "#d9a86680"],
  mid: ["#4b3b1c", "#2b210f", "#ffdca3e6"],
  near: ["#33280f", "#1a1408", "#ffd596cc"],
  snow: ["#ffe6b8", "#d49c57", "#6b4a22"],
};
function paintWood(g, W, H, wood, C, k) {
  g.fillStyle = lin(g, 0, 0, 0, H * 0.85, [
    [0, C.sky[0]],
    [0.5, C.sky[1]],
    [1, C.sky[2]],
  ]);
  g.fillRect(0, 0, W, H);
  if (C === COLD) {
    g.fillStyle = "#e9f3ea";
    for (const [x, y, r, a] of wood.stars) {
      g.globalAlpha = a;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // Out of focus, as the camera is on the number.
  const soft = (r, draw) => {
    const s = sheet(W, H, k * 0.5);
    draw(s.g);
    g.filter = `blur(${r * k}px)`;
    g.drawImage(s.cv, 0, 0, W, H);
    g.filter = "none";
  };
  const drift = (q, y, a, ph, c0, c1) => {
    q.fillStyle = lin(q, 0, y - a, 0, H, [
      [0, c0],
      [1, c1],
    ]);
    q.beginPath();
    q.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8)
      q.lineTo(
        x,
        y +
          Math.sin((x / H) * 1.9 + ph) * a +
          Math.sin((x / H) * 4.3 + ph) * a * 0.3,
      );
    q.lineTo(W, H);
    q.fill();
  };
  soft(H * 0.0045, (q) => {
    wood.far.forEach((t) => snowFir(q, t, ...C.far));
    drift(q, H * 0.79, H * 0.012, 1.2, C.snow[1], C.snow[2]);
  });
  soft(H * 0.0025, (q) => wood.mid.forEach((t) => snowFir(q, t, ...C.mid)));
  if (C === COLD)
    for (const o of wood.lights) {
      g.fillStyle = o.c;
      g.globalAlpha = o.a * 0.1;
      g.beginPath();
      g.arc(o.x, o.y, o.r * 2.6, 0, TAU);
      g.fill();
      g.globalAlpha = o.a;
      g.beginPath();
      g.arc(o.x, o.y, o.r, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    }
  soft(H * 0.002, (q) => {
    drift(q, H * 0.87, H * 0.018, 3.6, C.snow[0], C.snow[2]);
  });
  soft(H * 0.006, (q) => wood.near.forEach((t) => snowFir(q, t, ...C.near)));
}

/* ---------- the sparks ---------- */

/** A glow that thins out to nothing with no edge to it. */
export function softGlow(r, rgb, k) {
  const s = sheet(r * 2, r * 2, k),
    q = s.g.createRadialGradient(r, r, 0, r, r, r);
  for (let i = 0; i <= 12; i++) {
    const f = i / 12;
    q.addColorStop(
      f,
      `rgba(${rgb},${((1 - f) ** 3 * Math.exp(-f * 1.6)).toFixed(4)})`,
    );
  }
  s.g.fillStyle = q;
  s.g.fillRect(0, 0, r * 2, r * 2);
  return s;
}

// How sparks look as they cool: colour and share of their life.
const GOLD = ["#fffaf0", "#ffdf9c", "#ff9f45"];

/**
 * Sparks thrown from burning points: thin needles that thin out, fork at the end, and
 * embers that drop. u: the size of things (the number's type size). Drawn in a few batches,
 * so hundreds cost little.
 */
export function sparkShower(u, cols = GOLD) {
  let needles = [],
    embers = [],
    due = 0;
  const flare = softGlow(u * 0.62, "255,190,104", Math.min(1, 160 / u)),
    core = paintGlow(u * 0.12, "255,250,236", 1);
  const needle = (x, y, a, v, life, fork) =>
    needles.push({
      x,
      y,
      c: Math.cos(a),
      s: Math.sin(a),
      v,
      age: 0,
      life,
      fork,
    });
  return {
    /** dt more of fire at x, y (from px, py on the last frame). */
    burn(x, y, px, py, dt, heat = 1) {
      for (due += dt * 0.85 * heat; due > 1; due--) {
        const f = Math.random(),
          X = lerp(px, x, f),
          Y = lerp(py, y, f),
          // Mostly short, a few flying far.
          far = Math.random() ** 2.2;
        needle(
          X,
          Y,
          rnd(0, TAU),
          (u * lerp(0.9, 3.6, far)) / 1000,
          rnd(80, 190),
          Math.random() < 0.3,
        );
        if (Math.random() < 0.05) this.drop(X, Y);
      }
    },
    drop(x, y, spread = 1) {
      embers.push({
        x,
        y,
        vx: (rnd(-0.45, 0.45) * u * spread) / 1000,
        vy: (rnd(-0.5, 0.2) * u * spread) / 1000,
        age: 0,
        life: rnd(380, 900),
        r: u * rnd(0.005, 0.011),
      });
    },
    pop(x, y, n) {
      for (let i = 0; i < n; i++)
        needle(
          x,
          y,
          rnd(0, TAU),
          (u * rnd(1.4, 5)) / 1000,
          rnd(120, 280),
          Math.random() < 0.5,
        );
      for (let i = 0; i < n / 7; i++) this.drop(x, y, 2);
    },
    step(g, dt) {
      const born = [];
      for (const q of needles) {
        q.age += dt;
        if (q.fork && q.age > q.life * 0.72) {
          q.fork = false;
          const d = q.v * q.age,
            a = Math.atan2(q.s, q.c);
          for (let i = 0; i < 4; i++)
            born.push([
              q.x + q.c * d,
              q.y + q.s * d,
              a + rnd(-1.3, 1.3),
              (u * rnd(0.5, 1.5)) / 1000,
              rnd(50, 100),
            ]);
        }
      }
      born.forEach((b) => needle(...b, false));
      needles = needles.filter((q) => q.age < q.life);
      embers = embers.filter((q) => (q.age += dt) < q.life);
      g.globalCompositeOperation = "lighter";
      const w = Math.max(0.7, u * 0.0062);
      for (let i = 0; i < 3; i++) {
        g.fillStyle = cols[i];
        g.globalAlpha = [1, 0.85, 0.55][i];
        g.beginPath();
        for (const q of needles) {
          const f = q.age / q.life;
          if (Math.min(2, Math.floor(f * 3)) !== i) continue;
          // A needle: broad behind, a point in front, shorter as it dies.
          const d = q.v * q.age,
            l = Math.min(d, u * 0.2) * (1 - f * 0.5),
            t = Math.min(w * (1.25 - f * 0.7), l * 0.09),
            hx = q.x + q.c * d,
            hy = q.y + q.s * d + u * 0.02 * f * f;
          g.moveTo(hx, hy);
          g.lineTo(hx - q.c * l - q.s * t, hy - q.s * l + q.c * t);
          g.lineTo(hx - q.c * l + q.s * t, hy - q.s * l - q.c * t);
        }
        g.fill();
      }
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = cols[i];
        g.lineCap = "round";
        g.lineWidth = Math.max(1, u * [0.013, 0.011, 0.008][i]);
        g.globalAlpha = [1, 0.8, 0.45][i];
        g.beginPath();
        for (const q of embers) {
          const f = q.age / q.life;
          if (Math.min(2, Math.floor(f * 3)) !== i) continue;
          g.moveTo(q.x - q.vx * 22, q.y - q.vy * 22);
          g.lineTo(q.x, q.y);
        }
        g.stroke();
      }
      for (const q of embers) {
        q.vy += (u * 0.0026 * dt) / 1000;
        q.vx *= Math.exp(-dt / 700);
        q.x += q.vx * dt;
        q.y += q.vy * dt;
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    },
    /** The fire itself: a white heart in a warm glow. */
    fire(g, x, y, heat) {
      if (heat <= 0) return;
      const s = (0.62 + 0.42 * heat) * rnd(0.9, 1.1);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.min(1, 0.35 + 0.4 * heat);
      g.drawImage(
        flare.cv,
        x - u * 0.62 * s,
        y - u * 0.62 * s,
        u * 1.24 * s,
        u * 1.24 * s,
      );
      // A star of needles, new in every frame.
      for (const [n, r0, r1, w, c, a] of [
        [15, 0.16, 0.5, 0.006, cols[2], 0.6],
        [15, 0.1, 0.32, 0.007, cols[1], 0.85],
        [11, 0.06, 0.17, 0.011, cols[0], 1],
      ]) {
        g.fillStyle = c;
        g.globalAlpha = a * Math.min(1, 0.3 + 0.7 * heat);
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const b = rnd(0, TAU),
            l = u * lerp(r0, r1, Math.random() ** 2) * s,
            t = u * w,
            X = Math.cos(b),
            Y = Math.sin(b);
          g.moveTo(x + X * l, y + Y * l);
          g.lineTo(x - Y * t, y + X * t);
          g.lineTo(x + Y * t, y - X * t);
        }
        g.fill();
      }
      const m = u * 0.15 * s;
      g.globalAlpha = Math.min(1, 0.5 + heat * 0.5);
      g.drawImage(core.cv, x - m, y - m, m * 2, m * 2);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    },
  };
}

/* ---------- a burning line ---------- */

const FIRE = ["#ff6a14", "#ff7a1e", "#ff9434", "#ffa850", "#ffd08a", "#fff6e2"];

/** The piece of a figure from e0 to e1 (0–1 along it), as the canvas's path. */
function trace(g, f, e0, e1) {
  const a = along(f, e0),
    b = along(f, e1);
  g.beginPath();
  g.moveTo(a.x, a.y);
  for (let i = a.j; i < b.j; i++) {
    const [X, Y, lift] = f.pts[i];
    if (lift) g.moveTo(X, Y);
    else g.lineTo(X, Y);
  }
  if (!b.dark) g.lineTo(b.x, b.y);
}

/** Draws that piece white-hot in its glow. fat: 0 a burning line, 1 the figure's own weight. */
export function glowLine(g, f, e0, e1, { size, alpha = 1, fat = 0, cols = FIRE }) {
  g.globalCompositeOperation = "lighter";
  g.lineCap = g.lineJoin = "round";
  trace(g, f, e0, e1);
  [
    [0.36, 0.42, 0.045],
    [0.26, 0.33, 0.06],
    [0.18, 0.25, 0.1],
    [0.115, 0.19, 0.2],
    [0.07, 0.15, 0.5],
    [0.044, 0.12, 1],
  ].forEach(([w0, w1, a], i) => {
    g.strokeStyle = cols[i];
    g.globalAlpha = a * alpha;
    g.lineWidth = size * lerp(w0, w1, fat);
    g.stroke();
  });
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
}

/** Fine sparks standing off that piece. share: how many of the full growth of them. */
export function bristle(h, f, e0, e1, size, share = 1, cols = GOLD) {
  const n = (((e1 - e0) * f.len) / (size * 0.0062)) * share;
  h.globalCompositeOperation = "lighter";
  h.lineCap = "round";
  for (const [c, a, w, part, reach] of [
    [cols[2], 0.42, 0.006, 1, 0.42],
    [cols[1], 0.6, 0.005, 0.9, 0.22],
    [cols[0], 0.8, 0.0046, 0.8, 0.12],
  ]) {
    h.strokeStyle = c;
    h.globalAlpha = a;
    h.lineWidth = Math.max(0.6, size * w);
    h.beginPath();
    for (let i = Math.random(); i < n * part; i++) {
      const p = along(f, rnd(e0, e1));
      if (p.dark) continue;
      const a0 = rnd(0, TAU),
        l = size * reach * (0.25 + 0.75 * Math.random() ** 2),
        x = p.x + Math.cos(a0) * l,
        y = p.y + Math.sin(a0) * l;
      h.moveTo(p.x, p.y);
      h.quadraticCurveTo(
        lerp(p.x, x, 0.6),
        lerp(p.y, y, 0.6) - l * 0.05,
        x,
        y + l * 0.12,
      );
      // Now and then one ends in a little star.
      if (Math.random() < 0.11)
        for (let j = 0; j < 4; j++) {
          const b = rnd(0, TAU),
            m = l * 0.22;
          h.moveTo(x, y + l * 0.12);
          h.lineTo(x + Math.cos(b) * m, y + l * 0.12 + Math.sin(b) * m);
        }
    }
    h.stroke();
  }
  h.globalAlpha = 1;
}
const GROWTH = 240; // how long a bristle stays: they are drawn anew as the old ones fade

/** Lets everything drawn on h fade by dt, so the bristles keep moving. */
export function fadeBristles(h, W, H, dt) {
  h.globalCompositeOperation = "destination-out";
  h.globalAlpha = 1 - Math.exp(-dt / GROWTH);
  h.fillStyle = "#000";
  h.fillRect(0, 0, W, H);
  h.globalAlpha = 1;
}

/**
 * One frame of a figure on fire at t. It catches at one point (f.seed) at f.a, and the fire has
 * run both ways to its ends by f.b; then the whole of it burns. hair: where the bristles are
 * kept; heat: 1 burning, down to 0 as it goes out. Returns the piece alight, or null before it.
 */
export function burnFigure(f, t, dt, { g, hair, shower, size, heat = 1, cols }) {
  if (t < f.a) return null;
  if (!f.lit) {
    f.lit = [f.seed, f.seed];
    const p = along(f, f.seed);
    shower.pop(p.x, p.y, 26);
  }
  const e = easeInOut(clamp((t - f.a) / (f.b - f.a), 0, 1)),
    [was0, was1] = f.lit,
    e0 = f.seed * (1 - e),
    e1 = lerp(f.seed, 1, e);
  if (e0 < was0) bristle(hair, f, e0, was0, size, 1, cols);
  if (e1 > was1) bristle(hair, f, was1, e1, size, 1, cols);
  f.lit = [e0, e1];
  if (heat > 0) {
    bristle(hair, f, e0, e1, size, (dt / GROWTH) * heat, cols);
    // Sparks fly from all along it.
    for (let i = 0; i < 3; i++) {
      const p = along(f, rnd(e0, e1));
      if (!p.dark) shower.burn(p.x, p.y, p.x, p.y, dt, 0.13 * heat * (e1 - e0));
    }
  }
  // The two ends of the fire while it is still running.
  if (e < 1)
    for (const q of [e0, e1]) {
      const p = along(f, q);
      if (p.dark) continue;
      shower.burn(p.x, p.y, p.x, p.y, dt, 0.4);
      shower.fire(g, p.x, p.y, 0.5 * (1 - e * 0.6));
    }
  return f.lit;
}

/* ---------- the scene ---------- */

/**
 * numbers: { x, y, size, text, from, to, card(el) }: the middle of each number, its type size,
 * when its first figure catches fire and when its last is all alight, and what makes its
 * element. All burn until `cool`; by D every number has cooled into its type.
 */
export function sparkWrite({ root, W, H, D, cool, numbers }) {
  const { k, still, live } = stage(root, W, H),
    u = numbers[0].size,
    wood = plantWood(W, H);

  const back = still();
  paintWood(back.g, W, H, wood, COLD, k);
  // The lit wood is only ever seen soft, so it is kept small.
  const q = Math.min(1, 520 / W),
    warm = sheet(W, H, q),
    glow = sheet(W, H, q);
  paintWood(warm.g, W, H, wood, WARM, q);
  glow.cv.style.cssText = back.cv.style.cssText;
  root.append(glow.cv);
  const hair = still(),
    cards = document.createElement("div");
  cards.className = "sw-cards";
  root.append(cards);
  const top = live(),
    { g } = top;

  const box = root.getBoundingClientRect(),
    NEXT = 0.55; // how far along a figure's fire is when the next one catches
  const N = numbers.map((n) => {
    const hold = document.createElement("div");
    hold.className = "sw-hold";
    hold.style.cssText = `left:${n.x}px;top:${n.y}px`;
    cards.append(hold);
    const card = n.card(hold),
      figures = strokesOf(card, n.text, n.size, box),
      run = (n.to - n.from) / (1 + NEXT * (figures.length - 1));
    card.style.opacity = 0;
    figures.forEach((f, i) => {
      f.a = n.from + i * NEXT * run;
      f.b = f.a + run;
      f.seed = rnd(0.25, 0.75);
      const xs = f.pts.map((p) => p[0]);
      f.x = (Math.min(...xs) + Math.max(...xs)) / 2;
    });
    return { ...n, card, figures, shower: sparkShower(n.size), light: 0 };
  });

  const flakes = Array.from({ length: Math.round((W / H) * 34) }, () => ({
    x: rnd(0, W),
    y: rnd(0, H),
    r: H * rnd(0.0016, 0.0048),
    v: H * rnd(0.03, 0.09),
    ph: rnd(0, TAU),
  }));
  const puff = paintGlow(H * 0.1, "214,196,166", 0.6);
  let smoke = [],
    nextPuff = 0;
  const SETTLE = Math.min(420, D * 0.15);

  const step = (t, dt) => {
    top.begin(t, dt);
    const out = t - cool,
      heat = 1 - easeInOut(clamp(out / (SETTLE * 0.7), 0, 1)),
      fires = [];
    for (const n of N) {
      n.light = 0;
      for (const f of n.figures) {
        const lit = easeOut(clamp((t - f.a) / (f.b - f.a), 0, 1)) * heat;
        n.light += lit / n.figures.length;
        if (lit > 0) fires.push({ x: f.x, y: n.y, lit, f });
      }
    }

    /* the wood lights up round the burning numbers */
    const G = glow.g;
    G.globalCompositeOperation = "copy";
    G.fillStyle = "#0000";
    G.fillRect(0, 0, W, H);
    G.globalCompositeOperation = "source-over";
    for (const n of N) {
      if (n.light <= 0) continue;
      const r = (H * 0.62 + n.size * 0.4) * rnd(0.96, 1.03),
        a = 0.85 * n.light * rnd(0.88, 1),
        m = G.createRadialGradient(n.x, n.y, 0, n.x, n.y, r);
      m.addColorStop(0, `rgba(0,0,0,${a})`);
      m.addColorStop(0.3, `rgba(0,0,0,${a * 0.5})`);
      m.addColorStop(0.65, `rgba(0,0,0,${a * 0.14})`);
      m.addColorStop(1, "rgba(0,0,0,0)");
      G.fillStyle = m;
      G.fillRect(n.x - r, n.y - r, r * 2, r * 2);
    }
    G.globalCompositeOperation = "source-in";
    G.drawImage(warm.cv, 0, 0, W, H);

    /* smoke, lit from below */
    if (t > nextPuff && fires.length) {
      nextPuff = t + 46;
      const { f, lit } = fires[Math.floor(rnd(0, fires.length))],
        p = along(f, rnd(...(f.lit ?? [f.seed, f.seed])));
      if (lit > 0.3)
        smoke.push({
          x: p.x,
          y: p.y,
          age: 0,
          s: rnd(0.35, 0.6),
          v: rnd(-0.03, 0.05),
        });
    }
    smoke = smoke.filter((s) => (s.age += dt) < 1100);
    for (const s of smoke) {
      const f = s.age / 1100,
        r = u * (0.12 + f * 0.75) * s.s * 1.5;
      g.globalAlpha =
        0.11 * Math.sin(Math.PI * Math.min(1, f * 1.4 + 0.08)) * (1 - f * 0.6);
      g.drawImage(
        puff.cv,
        s.x + s.v * s.age * u * 0.01 - r,
        s.y - u * 0.7 * f - r,
        r * 2,
        r * 2,
      );
    }

    /* snow, bright where the light falls on it */
    for (const f of flakes) {
      f.y += (f.v * dt) / 1000;
      if (f.y > H + 4) f.y = -4;
      const x = f.x + Math.sin(t / 900 + f.ph) * H * 0.012;
      let near = 0;
      for (const p of fires)
        near = Math.max(
          near,
          p.lit * (1 - Math.hypot(p.x - x, p.y - f.y) / (H * 0.55)),
        );
      g.globalAlpha = 0.16 + 0.75 * near ** 1.3;
      g.fillStyle = near > 0.12 ? "#ffe9c4" : "#dbe9e0";
      g.beginPath();
      g.arc(x, f.y, f.r, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    /* the numbers on fire, cooling into their type */
    const fade = easeInOut(clamp((out - SETTLE * 0.35) / SETTLE, 0, 1));
    fadeBristles(hair.g, W, H, dt);
    if (out > 0) hair.cv.style.opacity = 1 - fade;
    for (const n of N) {
      n.figures.forEach((f, i) => {
        const lit = burnFigure(f, t, dt, {
          g,
          hair: hair.g,
          shower: n.shower,
          size: n.size,
          heat,
        });
        if (!lit || fade >= 1) return;
        // The line thickens to the figure's own weight as it cools.
        glowLine(g, f, ...lit, {
          size: n.size,
          alpha: (1 - fade) * (1 - 0.14 * Math.random() * heat),
          fat: easeOut(clamp((out - i * SETTLE * 0.1) / SETTLE, 0, 1)),
        });
      });
      n.card.style.opacity = easeInOut(clamp(out / (SETTLE * 0.9), 0, 1));
      n.shower.step(g, dt);
    }
  };

  // The camera leaves: the number goes ahead, the last sparks fall and the wood goes dark.
  root.sparkRig = {
    leave(ms) {
      for (const e of [hair.cv, cards])
        e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], {
          duration: e === cards ? 60 : ms * 0.3,
          fill: "forwards",
        });
      N.forEach((n) => (n.figures = []));
      const t0 = performance.now();
      let last = t0;
      const on = (now) => {
        if (!root.isConnected || now - t0 > ms) return;
        step(D + now - t0, Math.min(50, Math.max(0, now - last)));
        last = now;
        requestAnimationFrame(on);
      };
      requestAnimationFrame(on);
    },
  };
  return { step };
}
