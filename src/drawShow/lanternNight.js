// The sky-lantern scenes, single (engine.js) and group (groupEngine.js): a lake on a dark
// blue night, a long-haired girl letting go of a paper lantern from her rowing boat, and the
// camera looking up after it into a sky full of lights that glimmer on the water. In a group
// draw the other numbers are up there already, and hers rises to join them.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  paintGlow,
  pick,
  put,
  rgba,
  rnd,
  sheet,
  stage,
  TAU,
} from "./paintKit.js";

/** The size of a number on a lantern of width w, for digits n. */
export const lanternInk = (w, n) => Math.min(0.43, 0.8 / (n * 0.62)) * w;

const FLAME = "255,214,146";
const mix = (a, b, q) => {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * q))})`;
};

const grad = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const glowAt = (g, x, y, r, rgb, a, sy = 1) => {
  g.save();
  g.translate(x, y);
  g.scale(1, sy);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
  q.addColorStop(0, `rgba(${rgb},${a})`);
  q.addColorStop(0.45, `rgba(${rgb},${a * 0.38})`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
};

/* ---------- a lantern ---------- */

// A drum of paper, open at the foot, where the flame burns. Everything about it is in widths
// of its paper, from the middle: it reaches from -TALL/2 to TALL/2, seen from below.
const TALL = 1.38,
  HOOP = 0.465,
  LIFT = 0.1;
// Half the paper's width at v, from the top (0) to the foot (1): nearly straight, with a
// soft edge round the top. belly makes it rounder.
const girth = (v, belly = 0) => {
  const edge = v < 0.075 ? Math.sqrt(1 - ((0.075 - v) / 0.075) ** 2) : 1,
    side =
      HOOP +
      (0.5 - HOOP) * Math.min(1, Math.sin(Math.PI * (0.14 + v * 0.86)) * 1.25);
  return (side - belly * (v - 0.45) ** 2) * (0.87 + 0.13 * edge);
};

function paperPath(g, w, belly = 0) {
  // Closer together at the top, where the outline turns fastest.
  const N = 48,
    step = (i) => (i / N) ** 2.4,
    at = (v) => (v - 0.5) * TALL * w,
    top = girth(0, belly) * w,
    foot = girth(1, belly) * w;
  g.beginPath();
  for (let i = N; i >= 0; i--)
    g.lineTo(-girth(step(i), belly) * w, at(step(i)));
  // From below, the near side of a ring is its higher one.
  g.ellipse(0, at(0), top, LIFT * w * 0.62, 0, Math.PI, TAU);
  for (let i = 0; i <= N; i++) g.lineTo(girth(step(i), belly) * w, at(step(i)));
  g.ellipse(0, at(1), foot, LIFT * w, 0, 0, Math.PI, true);
  g.closePath();
}

// Paper colours, from the top to the foot, the shade at the sides, and how round it is. The
// first is the one that carries numbers, whoever wins; the rest fill the sky.
export const PAPERS = [
  [["#a92c1c", "#d04426", "#f0703f", "#fb9a5c", "#ffcf94"], "#64130f", 0],
  [["#a3541c", "#cc772b", "#ea9f45", "#f8c672", "#ffe7b0"], "#5e2710", 0.3],
  [["#8d3046", "#bd505d", "#df7c77", "#f2ab95", "#ffdcc1"], "#4c1430", 0],
  [["#8a1a1c", "#b82b26", "#da4534", "#ef6d49", "#ffb27f"], "#4b0c14", 0.16],
];

function paintLantern(w, k, paper = PAPERS[0]) {
  const [tones, shade, belly] = paper,
    pad = w * 0.12,
    s = sheet(w + pad * 2, w * (TALL + LIFT * 1.7) + pad * 2, k),
    { g } = s,
    foot = (TALL / 2) * w,
    hoop = girth(1, belly) * w;
  s.ox = w / 2 + pad;
  s.oy = foot + LIFT * 0.65 * w + pad;
  g.translate(s.ox, s.oy);

  /* the open foot: the inside of the far side, bright from the flame */
  g.beginPath();
  g.ellipse(0, foot, hoop, LIFT * w, 0, 0, TAU);
  g.fillStyle = tones[2];
  g.fill();
  g.save();
  g.clip();
  glowAt(g, 0, foot, hoop * 1.15, "255,226,150", 1, 0.5);
  g.restore();

  /* the paper */
  g.save();
  paperPath(g, w, belly);
  g.clip();
  g.fillStyle = grad(
    g,
    0,
    -foot,
    0,
    foot,
    [0, 0.24, 0.56, 0.84, 1].map((o, i) => [o, tones[i]]),
  );
  g.fillRect(-w, -w, w * 2, w * 2);
  glowAt(g, 0, foot * 0.94, w * 0.82, "255,226,150", 0.8, 1.1);
  // The paper is uneven: soft patches and a few long fibres, light and dark.
  for (let i = 0; i < 70; i++)
    glowAt(
      g,
      rnd(-0.5, 0.5) * w,
      rnd(-0.7, 0.6) * w,
      rnd(0.04, 0.13) * w,
      i % 2 ? "255,206,140" : "120,24,12",
      rnd(0.04, 0.13),
      rnd(0.7, 2),
    );
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = rnd(-0.48, 0.48) * w,
      y = rnd(-0.7, 0.5) * w,
      l = rnd(0.1, 0.4) * w;
    g.strokeStyle =
      i % 2
        ? rgba("#ffd9a0", rnd(0.05, 0.16))
        : rgba("#7a1a10", rnd(0.04, 0.12));
    g.lineWidth = rnd(0.003, 0.009) * w;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + rnd(-0.02, 0.02) * w, y + l / 2, x, y + l);
    g.stroke();
  }
  // Round: darker where the paper turns away from us, and along the top.
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [
    [0, rgba(shade, 0.7)],
    [0.1, rgba(shade, 0.3)],
    [0.3, rgba(shade, 0)],
    [0.72, rgba(shade, 0)],
    [0.91, rgba(shade, 0.28)],
    [1, rgba(shade, 0.68)],
  ]);
  g.fillRect(-w, -w, w * 2, w * 2);
  g.fillStyle = grad(g, 0, -foot - LIFT * 0.62 * w, 0, -foot * 0.62, [
    [0, rgba(shade, 0.55)],
    [0.3, rgba(shade, 0.2)],
    [1, rgba(shade, 0)],
  ]);
  g.fillRect(-w, -w, w * 2, w * 2);
  // The fold round the top, and the hem over the hoop.
  g.strokeStyle = rgba(tones[4], 0.3);
  g.lineWidth = w * 0.012;
  g.beginPath();
  g.ellipse(
    0,
    -foot + w * 0.05,
    girth(0.04, belly) * w,
    LIFT * w * 0.6,
    0,
    Math.PI,
    TAU,
  );
  g.stroke();
  g.strokeStyle = "rgba(255,238,190,.75)";
  g.lineWidth = w * 0.026;
  g.beginPath();
  g.ellipse(0, foot - w * 0.008, hoop, LIFT * w, 0, Math.PI, TAU);
  g.stroke();
  g.restore();

  /* the hoop, with thin wires to the burner */
  g.strokeStyle = "rgba(110,40,14,.4)";
  g.lineWidth = w * 0.004;
  for (const x of [-0.8, 0.8]) {
    g.beginPath();
    g.moveTo(x * hoop, foot - LIFT * w * 0.6);
    g.lineTo(-x * hoop, foot + LIFT * w * 0.6);
    g.stroke();
  }
  g.strokeStyle = "#a8481f";
  g.lineWidth = w * 0.012;
  g.beginPath();
  g.ellipse(0, foot, hoop, LIFT * w, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = "rgba(255,222,160,.75)";
  g.lineWidth = w * 0.005;
  g.beginPath();
  g.ellipse(0, foot + w * 0.004, hoop, LIFT * w, 0, 0.12, Math.PI - 0.12);
  g.stroke();
  return s;
}

// The burner and its flame, r half its width: a broad white-hot flame in a small dark dish.
export function paintFlame(r, k) {
  const s = sheet(r * 6, r * 5, k),
    { g } = s;
  s.ox = r * 3;
  s.oy = r * 3;
  g.translate(s.ox, s.oy);
  glowAt(g, 0, -r * 0.6, r * 2.3, "255,236,170", 0.95);
  g.fillStyle = "#4a1a10";
  g.beginPath();
  g.ellipse(0, r * 0.12, r * 0.72, r * 0.26, 0, 0, TAU);
  g.fill();
  const flame = (q, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-r * 0.6 * q, 0);
    g.bezierCurveTo(
      -r * 1.1 * q,
      -r * 0.8 * q,
      -r * 0.85 * q,
      -r * 1.25 * q,
      -r * 0.62 * q,
      -r * 1.5 * q,
    );
    g.quadraticCurveTo(
      -r * 0.38 * q,
      -r * 1.15 * q,
      -r * 0.1 * q,
      -r * 1.75 * q,
    );
    g.quadraticCurveTo(r * 0.22 * q, -r * 1.15 * q, r * 0.6 * q, -r * 1.45 * q);
    g.bezierCurveTo(
      r * 0.9 * q,
      -r * 1.1 * q,
      r * 1.05 * q,
      -r * 0.75 * q,
      r * 0.6 * q,
      0,
    );
    g.quadraticCurveTo(0, r * 0.3 * q, -r * 0.6 * q, 0);
    g.fill();
  };
  flame(1, "#ffc861");
  flame(0.86, "#ffedb4");
  flame(0.66, "#fffdf2");
  return s;
}

// A lantern far away, painted together with its light.
export function paintFar(w, k, paper) {
  const r = w * 1.7,
    s = sheet(r * 2, r * 2, k),
    { g } = s;
  s.ox = s.oy = r;
  glowAt(g, r, r + w * 0.25, r - w * 0.25, "255,138,72", 0.5);
  put(g, paintLantern(w, k, paper), r, r);
  put(g, paintFlame(w * 0.12, k), r, r + (TALL / 2) * w + w * 0.05);
  return s;
}

/* ---------- the ground ---------- */

function pine(g, x, y, h, c, snow) {
  g.fillStyle = c;
  g.fillRect(x - h * 0.02, y - h * 0.1, h * 0.04, h * 0.12);
  for (let i = 0; i < 4; i++) {
    const top = y - h + i * h * 0.19,
      b = top + h * 0.34,
      w = h * (0.13 + i * 0.062);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x, top);
    g.quadraticCurveTo(x + w * 0.35, b - h * 0.1, x + w, b);
    g.quadraticCurveTo(x, b + h * 0.045, x - w, b);
    g.quadraticCurveTo(x - w * 0.35, b - h * 0.1, x, top);
    g.fill();
    g.fillStyle = snow;
    g.beginPath();
    g.moveTo(x, top);
    g.quadraticCurveTo(x - w * 0.35, b - h * 0.1, x - w, b);
    g.quadraticCurveTo(x - w * 0.62, b - h * 0.035, x - w * 0.45, b - h * 0.05);
    g.quadraticCurveTo(x - w * 0.2, b - h * 0.03, x - w * 0.08, b - h * 0.12);
    g.fill();
  }
}

function chapel(g, x, y, h, lamps) {
  const wall = "#24483e",
    dark = "#183830",
    snow = "#a9c2b4",
    warm = "#f3d9a0";
  const roof = (pts) => {
    g.fillStyle = snow;
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.fill();
  };
  const win = (...a) => lamps.push(() => pane(...a));
  const pane = (a, b, w, t) => {
    glowAt(g, a, b, w * 5, FLAME, 0.4);
    g.fillStyle = warm;
    g.beginPath();
    g.moveTo(a - w, b + t);
    g.lineTo(a - w, b);
    g.quadraticCurveTo(a - w, b - w * 1.5, a, b - w * 1.9);
    g.quadraticCurveTo(a + w, b - w * 1.5, a + w, b);
    g.lineTo(a + w, b + t);
    g.fill();
    g.strokeStyle = dark;
    g.lineWidth = w * 0.22;
    g.beginPath();
    g.moveTo(a, b - w * 1.9);
    g.lineTo(a, b + t);
    g.moveTo(a - w, b + t * 0.25);
    g.lineTo(a + w, b + t * 0.25);
    g.stroke();
  };
  // The nave, its long side towards us.
  g.fillStyle = wall;
  g.fillRect(x, y - h * 0.34, h * 0.66, h * 0.36);
  roof([
    [x - h * 0.02, y - h * 0.33],
    [x + h * 0.06, y - h * 0.56],
    [x + h * 0.6, y - h * 0.56],
    [x + h * 0.7, y - h * 0.33],
  ]);
  g.fillStyle = "rgba(20,56,47,.35)";
  g.fillRect(x, y - h * 0.335, h * 0.66, h * 0.03);
  for (let i = 0; i < 3; i++)
    win(x + h * (0.2 + i * 0.17), y - h * 0.18, h * 0.03, h * 0.08);
  // The tower, its spire and the cross.
  g.fillStyle = dark;
  g.fillRect(x - h * 0.16, y - h * 0.58, h * 0.24, h * 0.6);
  g.fillStyle = wall;
  g.fillRect(x - h * 0.16, y - h * 0.58, h * 0.15, h * 0.6);
  roof([
    [x - h * 0.19, y - h * 0.57],
    [x - h * 0.04, y - h * 0.94],
    [x + h * 0.11, y - h * 0.57],
  ]);
  g.fillStyle = "rgba(20,56,47,.45)";
  g.beginPath();
  g.moveTo(x - h * 0.04, y - h * 0.94);
  g.lineTo(x + h * 0.11, y - h * 0.57);
  g.lineTo(x + h * 0.01, y - h * 0.57);
  g.fill();
  g.strokeStyle = "#e6dcc0";
  g.lineWidth = h * 0.012;
  g.beginPath();
  g.moveTo(x - h * 0.04, y - h * 0.94);
  g.lineTo(x - h * 0.04, y - h * 1.04);
  g.moveTo(x - h * 0.07, y - h * 1.008);
  g.lineTo(x - h * 0.01, y - h * 1.008);
  g.stroke();
  win(x - h * 0.05, y - h * 0.42, h * 0.032, h * 0.06);
  win(x - h * 0.05, y - h * 0.1, h * 0.042, h * 0.12);
}

function house(g, x, y, h, lamps) {
  g.fillStyle = "#1c4037";
  g.fillRect(x - h * 0.6, y - h * 0.55, h * 1.2, h * 0.6);
  g.fillStyle = "#9db8a9";
  g.beginPath();
  g.moveTo(x - h * 0.75, y - h * 0.5);
  g.lineTo(x - h * 0.42, y - h);
  g.lineTo(x + h * 0.42, y - h);
  g.lineTo(x + h * 0.75, y - h * 0.5);
  g.fill();
  lamps.push(() => {
    for (const a of [-0.28, 0.28]) {
      glowAt(g, x + a * h, y - h * 0.24, h * 0.5, FLAME, 0.4);
      g.fillStyle = "#f0d49a";
      g.fillRect(x + a * h - h * 0.09, y - h * 0.35, h * 0.18, h * 0.22);
    }
  });
}

// Hills, woods and the chapel. The sheet starts at the top of the hills; field is where the
// open snow begins on it.
function paintVillage(g, W, H, field, side) {
  const ridge = (y, amp, c0, c1, ph) => {
    g.fillStyle = grad(g, 0, y - amp, 0, y + amp * 4, [
      [0, c0],
      [1, c1],
    ]);
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20)
      g.lineTo(
        x,
        y -
          amp * Math.sin(x / (H * 0.42) + ph) -
          amp * 0.45 * Math.sin(x / (H * 0.17) + ph * 2),
      );
    g.lineTo(W, H);
    g.fill();
  };
  const lamps = [];
  ridge(field - H * 0.13, H * 0.03, "#1f4d42", "#17392f", rnd(0, 6));
  for (let x = -10; x < W; x += H * rnd(0.022, 0.05))
    pine(
      g,
      x,
      field - H * rnd(0.055, 0.075),
      H * rnd(0.06, 0.11),
      "#15382f",
      "rgba(120,158,142,.22)",
    );
  ridge(field - H * 0.035, H * 0.014, "#4d7567", "#335a4e", rnd(0, 6));
  const cx = side < 0 ? W * 0.13 : W * 0.8;
  for (const [a, h] of [
    [-0.42, 0.075],
    [1.02, 0.07],
    [1.34, 0.085],
  ])
    house(g, cx + a * H * 0.27, field - H * 0.012, H * h, lamps);
  chapel(g, cx, field, H * 0.27, lamps);
  ridge(field + H * 0.012, H * 0.01, "#86a898", "#3d6355", rnd(0, 6));
  // Nearer pines at both sides, thinning towards the middle.
  const trees = [];
  for (let x = -H * 0.02; x < W + H * 0.05; x += H * rnd(0.05, 0.1)) {
    const m = Math.abs(x / W - 0.5) * 2;
    if (Math.abs(x - cx - H * 0.05) < H * 0.27 || Math.random() > 0.25 + m)
      continue;
    trees.push([
      x,
      field + H * rnd(0.015, 0.05),
      H * (0.1 + 0.13 * m * rnd(0.6, 1.1)),
    ]);
  }
  trees
    .sort((a, b) => a[1] - b[1])
    .forEach(([x, y, h]) =>
      pine(g, x, y, h, "#0f2f27", "rgba(178,206,190,.42)"),
    );
  // Night over all of it, but for the windows.
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(9,10,32,.78)";
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.85;
  lamps.forEach((f) => f());
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
}

/**
 * The girl, seen from behind as she looks up: feet at x, y, r the size of her head; the boat
 * hides her from the hips down. hold: how far out and up her hands are while she holds the
 * lantern; free: 0 while she holds it, 1 once she has let go and her arms open after it;
 * light: how much of its light reaches her.
 */
function girl(g, x, y, r, hold, free, light, t) {
  const tone = (dark, lit) => mix(dark, lit, light),
    rim = `rgba(255,226,172,${0.08 + 0.7 * light})`,
    breeze = Math.sin(t / 420),
    fill = (c, f) => {
      g.fillStyle = c;
      g.beginPath();
      f();
      g.fill();
    },
    down = (y0, y1, lit, dark) =>
      grad(g, 0, y0 * r, 0, y1 * r, [
        [0, tone(dark, lit)],
        [1, dark],
      ]);
  g.save();
  g.translate(x, y - free * r * 0.2);
  g.lineCap = "round";
  g.lineJoin = "round";

  /* arms: puffed at the shoulder, then a narrow sleeve */
  for (const sd of [-1, 1]) {
    const hx = sd * (hold[0] + (r * 2.9 - hold[0]) * free),
      hy = -hold[1] + r * (0.2 * free + 0.06 * breeze * free * sd),
      sx = sd * r * 0.95,
      sy = -r * 6.2,
      ex = (sx + hx) / 2 + sd * r * 0.36 * (1 - free * 0.6),
      ey = (sy + hy) / 2 + r * 0.42;
    const line = (c, w, dx, to = 1) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(sx + dx, sy);
      if (to === 1) g.quadraticCurveTo(ex + dx, ey, hx + dx, hy + r * 0.42);
      else g.lineTo(sx + dx + (ex - sx) * to, sy + (ey - sy) * to);
      g.stroke();
    };
    line(tone("#231c2c", "#e2b9a4"), r * 0.56, 0);
    line(`rgba(255,236,200,${0.04 + 0.4 * light})`, r * 0.13, -sd * r * 0.19);
    line(tone("#2a2134", "#d9a7a0"), r * 1.02, 0, 0.42);
    line(
      `rgba(255,236,200,${0.03 + 0.3 * light})`,
      r * 0.2,
      -sd * r * 0.28,
      0.42,
    );
    // The hand, fingers together against the paper, spread once it is gone.
    g.save();
    g.translate(hx, hy);
    g.rotate(Math.atan2(hx - ex, ey - hy));
    g.strokeStyle = tone("#2c2028", "#f0c6a2");
    fill(tone("#2c2028", "#f0c6a2"), () =>
      g.ellipse(0, r * 0.12, r * 0.25, r * 0.32, 0, 0, TAU),
    );
    g.lineWidth = r * 0.13;
    for (let i = 0; i < 4; i++) {
      const a = (i - 1.5) * (0.13 + 0.16 * free);
      g.beginPath();
      g.moveTo((i - 1.5) * r * 0.12, 0);
      g.lineTo(
        (i - 1.5) * r * 0.12 + Math.sin(a) * r * 0.45,
        -Math.cos(a) * r * 0.45,
      );
      g.stroke();
    }
    g.beginPath();
    g.moveTo(-sd * r * 0.18, r * 0.16);
    g.lineTo(-sd * r * 0.42, -r * 0.08);
    g.stroke();
    g.restore();
  }

  /* the dress: a fitted back and a full skirt */
  fill(down(-6.8, -1.4, "#a5626e", "#1f1626"), () => {
    g.moveTo(-r * 0.62, -r * 6.95);
    g.bezierCurveTo(
      -r * 1.5,
      -r * 6.8,
      -r * 1.2,
      -r * 5.6,
      -r * 0.95,
      -r * 4.7,
    );
    g.bezierCurveTo(-r * 1.9, -r * 4.3, -r * 2.7, -r * 2.8, -r * 3, -r * 0.6);
    g.lineTo(r * 3, -r * 0.6);
    g.bezierCurveTo(r * 2.7, -r * 2.8, r * 1.9, -r * 4.3, r * 0.95, -r * 4.7);
    g.bezierCurveTo(r * 1.2, -r * 5.6, r * 1.5, -r * 6.8, r * 0.62, -r * 6.95);
  });
  g.lineWidth = r * 0.09;
  for (const a of [-1, -0.62, 0.62, 1]) {
    g.strokeStyle = `rgba(255,214,190,${0.03 + 0.16 * light})`;
    g.beginPath();
    g.moveTo(a * r * 0.9, -r * 4.6);
    g.quadraticCurveTo(a * r * 1.9, -r * 3.6, a * r * 2.5, -r * 1);
    g.stroke();
  }

  /* her hair: it falls from the crown past her waist, wider all the way, and stirs */
  const locks = (q) => {
    // q from -1 to 1 across the hair; where that lock starts, bends and ends.
    // They wave a little, each out of step with the next.
    const w = breeze * r * 0.16,
      c = Math.sin(q * 7) * r * 0.24;
    return [
      [q * r * 0.98, -r * (8.15 - 0.5 * q * q)],
      [q * r * 1.62 + c + w * 0.2, -r * 6.7],
      [q * r * 1.02 - c + w * 0.7 - r * 0.3, -r * 4.5],
      [q * r * 1.95 + w * 1.5 + r * 0.3, -r * (1.5 + 0.35 * Math.cos(q * 5))],
    ];
  };
  const L = locks(-1),
    M = locks(1);
  fill(down(-9, -1.6, "#c99252", "#241a22"), () => {
    g.moveTo(...L[0]);
    g.bezierCurveTo(...L[1], ...L[2], ...L[3]);
    for (let i = -4; i <= 4; i++) {
      const [ex, ey] = locks(i / 4)[3];
      g.quadraticCurveTo(ex - r * 0.2, ey + r * 0.3, ex, ey);
    }
    g.bezierCurveTo(...M[2], ...M[1], ...M[0]);
    g.bezierCurveTo(r * 1.06, -r * 9.3, -r * 1.06, -r * 9.3, ...L[0]);
  });
  for (let i = 0; i < 17; i++) {
    const q = -0.92 + (i / 16) * 1.84,
      [a, b, c, d] = locks(q),
      shine = i % 3 === 1;
    g.strokeStyle = shine
      ? `rgba(255,224,160,${0.05 + 0.5 * light * (1 - Math.abs(q) * 0.4)})`
      : `rgba(70,36,22,${0.18 + 0.16 * light})`;
    g.lineWidth = r * (shine ? 0.1 : 0.075);
    g.beginPath();
    g.moveTo(a[0] * 0.55, -r * (8.75 - 0.35 * q * q));
    g.quadraticCurveTo(a[0] * 1.02, -r * 8.3, a[0], a[1] + r * 0.3);
    g.bezierCurveTo(...b, ...c, d[0], d[1] - r * 0.1);
    g.stroke();
  }
  // The light that falls on the top of her head.
  g.strokeStyle = rim;
  g.lineWidth = r * 0.12;
  g.beginPath();
  g.moveTo(-r * 0.86, -r * 8.2);
  g.bezierCurveTo(
    -r * 0.66,
    -r * 9.08,
    r * 0.66,
    -r * 9.08,
    r * 0.86,
    -r * 8.2,
  );
  g.stroke();

  /* a wreath of small white flowers and leaves */
  for (let i = 0; i < 9; i++) {
    const q = (i - 4) / 4,
      fx = q * r * 0.98,
      fy = -r * (8.28 - 0.3 * (1 - q * q));
    fill(tone("#141f22", "#5f7f5c"), () => {
      g.ellipse(fx - r * 0.13, fy + r * 0.07, r * 0.17, r * 0.08, 0.6, 0, TAU);
      g.ellipse(fx + r * 0.13, fy + r * 0.07, r * 0.17, r * 0.08, -0.6, 0, TAU);
    });
    if (i % 2) continue;
    fill(tone("#454860", "#fff3de"), () => {
      for (let j = 0; j < 5; j++) {
        const a = (j * TAU) / 5 + i;
        g.moveTo(fx, fy);
        g.arc(
          fx + Math.cos(a) * r * 0.12,
          fy + Math.sin(a) * r * 0.12,
          r * 0.1,
          0,
          TAU,
        );
      }
    });
    fill(tone("#3a3340", "#d9a35e"), () => g.arc(fx, fy, r * 0.065, 0, TAU));
  }
  g.restore();
}

// The rowing boat from the side, w long, its rail at the origin: a high stem at both ends and
// a small lamp on the one in front.
function paintBoat(w, k, side) {
  const s = sheet(w * 1.2, w * 0.52, k),
    { g } = s,
    d = w * 0.135;
  s.ox = w * 0.6;
  s.oy = w * 0.32;
  g.translate(s.ox, s.oy);
  g.scale(side, 1);
  g.lineCap = "round";
  g.lineJoin = "round";
  const rail = () => {
    g.moveTo(-w * 0.5, -w * 0.075);
    g.bezierCurveTo(
      -w * 0.34,
      w * 0.012,
      w * 0.3,
      w * 0.02,
      w * 0.53,
      -w * 0.12,
    );
  };
  const hull = () => {
    g.beginPath();
    rail();
    g.bezierCurveTo(w * 0.5, w * 0.01, w * 0.42, d * 0.92, w * 0.3, d);
    g.lineTo(-w * 0.3, d);
    g.bezierCurveTo(
      -w * 0.41,
      d * 0.9,
      -w * 0.47,
      w * 0.02,
      -w * 0.5,
      -w * 0.075,
    );
    g.closePath();
  };
  g.fillStyle = grad(g, 0, -w * 0.06, 0, d, [
    [0, "#5d3a35"],
    [0.45, "#38232c"],
    [1, "#140f1d"],
  ]);
  hull();
  g.fill();
  g.save();
  g.clip();
  // Warmest under the girl, where the light falls.
  glowAt(g, 0, -w * 0.01, w * 0.32, "255,186,120", 0.3, 0.42);
  g.strokeStyle = "rgba(10,6,16,.5)";
  g.lineWidth = w * 0.004;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(-w * 0.5, -w * 0.075 + i * w * 0.036);
    g.bezierCurveTo(
      -w * 0.34,
      w * 0.012 + i * w * 0.034,
      w * 0.3,
      w * 0.02 + i * w * 0.034,
      w * 0.53,
      -w * 0.12 + i * w * 0.05,
    );
    g.stroke();
  }
  g.restore();
  // The rail, with the light along it.
  g.strokeStyle = "#6b463b";
  g.lineWidth = w * 0.017;
  g.beginPath();
  rail();
  g.stroke();
  g.strokeStyle = grad(g, -w * 0.5, 0, w * 0.5, 0, [
    [0, "rgba(255,214,160,.12)"],
    [0.5, "rgba(255,226,176,.8)"],
    [1, "rgba(255,214,160,.2)"],
  ]);
  g.lineWidth = w * 0.005;
  g.save();
  g.translate(0, -w * 0.006);
  g.beginPath();
  rail();
  g.stroke();
  g.restore();
  // The stem, curling over, and its lamp.
  g.strokeStyle = "#4c3030";
  g.lineWidth = w * 0.016;
  g.beginPath();
  g.moveTo(w * 0.52, -w * 0.11);
  g.quadraticCurveTo(w * 0.575, -w * 0.19, w * 0.545, -w * 0.225);
  g.quadraticCurveTo(w * 0.52, -w * 0.24, w * 0.51, -w * 0.215);
  g.stroke();
  glowAt(g, w * 0.51, -w * 0.18, w * 0.085, FLAME, 0.75);
  g.fillStyle = "#ffe6b0";
  g.beginPath();
  g.roundRect(w * 0.5, -w * 0.2, w * 0.02, w * 0.034, w * 0.006);
  g.fill();
  g.strokeStyle = "#2a1c20";
  g.lineWidth = w * 0.004;
  g.stroke();
  return s;
}

/* ---------- the scene ---------- */

/**
 * lanterns: one for each number, { x, y, w, turn, lock, card }: the middle of its paper and
 * its width at the end, from when until when its number comes round to us, and card(el),
 * which puts the number into el and returns it. One of them also has go and arrive: that one
 * is in the girl's hands until go and reaches its place at arrive. The rest float up there
 * from the start. look: [from, until], when the camera looks up. Call step(t, dt) every frame.
 */
export function lanternNight({ root, W, H, D, lanterns, look }) {
  const { k, live } = stage(root, W, H),
    side = Math.random() < 0.5 ? -1 : 1;
  // A picture as wide as the stage that slides as the camera looks up.
  const slab = (y, h) => {
    const s = sheet(W, h, k);
    s.cv.style.cssText = `position:absolute;left:0;top:${y}px;width:${W}px;height:${h}px;will-change:transform`;
    root.append(s.cv);
    return s;
  };
  root.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: Math.min(260, D * 0.14),
    easing: "ease-out",
  });

  /* the sky, with more of it above the stage */
  const UP = H * 0.42,
    // How far the shore and the girl sink away as the camera looks up: out of the picture.
    SINK = H * 0.62,
    NEAR = H * 0.95,
    sky = slab(-UP, H + UP);
  sky.g.fillStyle = grad(sky.g, 0, 0, 0, H + UP, [
    [0, "#04050f"],
    [0.42, "#0a0d24"],
    [0.72, "#1b1c48"],
    [1, "#3a2c5c"],
  ]);
  sky.g.fillRect(0, 0, W, H + UP);
  // A pale band of stars across it.
  for (let i = 0; i < 9; i++)
    glowAt(
      sky.g,
      W * (0.1 + i * 0.1),
      H * (0.55 - i * 0.045 * side + (side < 0 ? -0.35 : 0)) + UP * 0.2,
      H * rnd(0.22, 0.36),
      "132,128,214",
      0.07,
      0.6,
    );
  for (let i = 0; i < 230; i++) {
    const a = Math.random() ** 2.4;
    sky.g.fillStyle = `rgba(236,246,234,${0.16 + a * 0.62})`;
    sky.g.beginPath();
    sky.g.arc(
      rnd(0, W),
      rnd(0, H * 0.95 + UP),
      H * (0.0008 + a * 0.0017),
      0,
      TAU,
    );
    sky.g.fill();
  }
  /* lanterns far off: most of them wait above the stage until the camera looks up */
  const back = live(),
    sizes = [0.024, 0.044, 0.078].map((s) => ({
      w: H * s,
      sprs: PAPERS.map((c) => paintFar(H * s, k, c)),
    })),
    far = Array.from(
      { length: Math.round(clamp((W / H) * 76, 70, 185)) },
      () => {
        // Near ones are few; they are larger, quicker and move more as the camera turns.
        const n = Math.random() ** 2.3,
          w = H * (0.011 + 0.062 * n),
          s = sizes.find((q) => q.w >= w) ?? sizes[2];
        return {
          w,
          spr: pick(s.sprs),
          q: w / s.w,
          x: rnd(-0.03, 1.03) * W,
          y: rnd(-0.95, 0.62) * H,
          // How far it has moved down the stage once the camera looks up.
          drop: H * (0.36 + 0.5 * n),
          v: H * (0.018 + 0.1 * n) * rnd(0.8, 1.2),
          a: 0.5 + 0.45 * n,
          ph: rnd(0, TAU),
        };
      },
    ).sort((a, b) => a.w - b.w);

  /* the village */
  const FIELD = H * 0.7,
    hills = slab(H * 0.32, H * 0.72);
  paintVillage(hills.g, W, H, FIELD - H * 0.32, side);

  /* the lake, from the far shore down */
  const SHORE = H * 0.738,
    lake = slab(SHORE, H * 0.3);
  {
    const c = lake.g,
      h = H * 0.3;
    c.fillStyle = grad(c, 0, 0, 0, h, [
      [0, "#241f4a"],
      [0.25, "#141536"],
      [1, "#070817"],
    ]);
    c.fillRect(0, 0, W, h);
    // The windows across the water, and the ripples.
    const cx = (side < 0 ? 0.13 : 0.8) * W + H * 0.09;
    for (let i = 0; i < 90; i++) {
      const y = h * Math.random() ** 1.7,
        far = 1 - y / h;
      c.fillStyle = `rgba(255,204,140,${0.3 * far * far * Math.random()})`;
      const w = H * rnd(0.008, 0.035);
      c.fillRect(cx + rnd(-0.2, 0.32) * H - w / 2, y, w, H * 0.0022);
    }
    for (let i = 0; i < 260; i++) {
      const y = h * Math.random() ** 1.4,
        n = 0.25 + y / h,
        w = H * rnd(0.03, 0.16) * n;
      c.fillStyle =
        i % 3 ? `rgba(120,116,196,${rnd(0.04, 0.15)})` : "rgba(3,4,14,.3)";
      c.beginPath();
      c.ellipse(rnd(0, W), y, w, H * 0.0016 * (1 + n), 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = "rgba(196,190,240,.16)";
    c.fillRect(0, 0, W, H * 0.002);
  }

  /* the lanterns and the girl in her boat, then the numbers */
  const over = live(),
    { g } = over,
    { add, step: fly } = flying(g, H),
    inks = document.createElement("div");
  inks.className = "ln-inks";
  root.append(inks);

  const first = lanterns.findIndex((o) => o.go !== undefined),
    R = H * 0.039,
    FEET = H * 0.985,
    BOAT = H * 0.72,
    HELD = H * 0.19,
    // Not quite under where her lantern will end.
    boatX = clamp(
      lanterns[first].x + rnd(0.05, 0.13) * W * (Math.random() < 0.5 ? -1 : 1),
      W * 0.24,
      W * 0.76,
    ),
    bodies = new Map();
  const heroes = lanterns.map((o, i) => {
    const w = o.w,
      key = Math.round(w);
    if (!bodies.has(key))
      bodies.set(key, {
        lit: paintLantern(w, k),
        flame: paintFlame(w * 0.085, k),
        halo: paintGlow(w * 1.5, "255,132,66", 0.5),
        heart: paintGlow(w * 0.62, "255,214,140", 0.5),
      });
    const box = document.createElement("div");
    box.className = "ln-ink";
    inks.append(box);
    const card = o.card(box),
      text = card.textContent;
    // Each digit on its own, so the number can go round with the paper.
    card.replaceChildren(
      ...[...text].map((d) => {
        const e = document.createElement("span");
        e.textContent = d;
        return e;
      }),
    );
    const digits = [...card.children],
      mid = card.offsetWidth / 2;
    const held = i === first,
      s0 = held ? HELD / w : rnd(0.42, 0.52);
    return {
      ...o,
      ...bodies.get(key),
      box,
      digits: digits.map((el) => ({
        el,
        x: el.offsetLeft + el.offsetWidth / 2 - mid,
      })),
      held,
      // Where it is at first: in her hands, or up in the sky, much of it out of sight until
      // the camera looks up.
      hx: held ? boatX : o.x,
      hy: held ? FEET - R * 10.3 - (TALL / 2) * HELD : o.y - H * 0.42,
      s0,
      // How fast it goes when they all float off.
      leave: held ? 1.3 : rnd(1.15, 1.6),
      spin: (Math.random() < 0.5 ? -1 : 1) * Math.PI,
      ph: rnd(0, TAU),
      spark: 0,
    };
  });

  // No far lantern begins or ends half hidden behind one with a number, where it would look
  // like a part of it.
  const hides = (o, y, x0, y0, w) =>
    Math.abs(x0 - o.x) < w * 0.5 + o.w * 1.3 &&
    Math.abs(y0 - y) < w * 0.72 + o.w * 1.6;
  for (const o of far)
    for (let i = 0; i < 16; i++) {
      const end = o.y + o.drop - (o.v * D) / 1000;
      if (
        !heroes.some(
          (l) =>
            hides(o, end, l.x, l.y, l.w) ||
            hides(o, o.y, l.hx, l.hy, l.w * l.s0),
        )
      )
        break;
      o.x = rnd(-0.03, 1.03) * W;
    }

  // Fades out at both ends of the boat, into the lake.
  const under = grad(g, boatX - BOAT * 0.5, 0, boatX + BOAT * 0.5, 0, [
    [0, "rgba(9,9,28,0)"],
    [0.14, "rgba(9,9,28,.96)"],
    [0.86, "rgba(9,9,28,.96)"],
    [1, "rgba(9,9,28,0)"],
  ]);
  const shine = paintGlow(H * 0.05, "255,178,110", 1),
    boat = paintBoat(BOAT, k, -side);
  // Motes of light on the air.
  const motes = Array.from({ length: 44 }, () => ({
    x: rnd(0, W),
    y: rnd(0, H),
    r: H * rnd(0.0012, 0.0034),
    v: H * rnd(0.04, 0.09),
    ph: rnd(0, TAU),
  }));

  let sparks = [];
  const ember = (x, y, w) =>
    sparks.push({
      x,
      y,
      vx: rnd(-0.12, 0.12) * w,
      vy: rnd(0.05, 0.4) * w,
      r: w * rnd(0.004, 0.009),
      age: 0,
      life: rnd(420, 900),
      ph: rnd(0, TAU),
    });

  // The number starts round the back.
  const turned = (o, t) =>
    o.spin * (1 - easeInOut(clamp((t - o.turn) / (o.lock - o.turn), 0, 1)));

  // One that is up there already: it drifts, still climbing a little, until the end.
  function floating(o, t, cam) {
    const rest = 1 - easeInOut(clamp((t - D * 0.55) / (D * 0.43), 0, 1));
    return {
      q: 1,
      x: o.x + Math.sin(t / 900 + o.ph) * o.w * 0.09 * rest,
      y:
        o.hy +
        (o.y - o.hy) * cam +
        H * 0.05 * rest +
        Math.sin(t / 700 + o.ph * 2) * H * 0.008 * rest,
      s: o.s0 + (1 - o.s0) * cam,
      lean: Math.sin(t / 820 + o.ph) * 0.05 * rest,
      turn: turned(o, t),
      heat: 1,
    };
  }

  // The one she lets go of.
  function rising(o, t, cam) {
    const q = clamp((t - o.go) / (o.arrive - o.go), 0, 1),
      // Clear of the hands at once, then gently to a stop.
      e = easeInOut(q) * 0.6 + easeOut(q) * 0.4,
      grow = (1 - o.s0) * easeInOut(q),
      // It climbs ahead of the camera, which then catches up with it.
      ahead =
        Math.max(0, o.y - o.hy + H * 0.2) *
        0.46 *
        Math.sin(Math.PI * q ** 0.62),
      rest = clamp((D - t) / (D * 0.08), 0, 1),
      sway =
        Math.sin((t - o.go) / 520 + o.ph) * Math.min(1, q * 5) * (1 - q * 0.8),
      hover = q < 1 ? 0 : Math.sin((t - o.arrive) / 480) * H * 0.006 * rest,
      tug = t < o.go ? Math.sin(t / 170 + o.ph) * H * 0.0025 : 0,
      hy = o.hy + cam * H * 0.12 * (1 - q);
    return {
      q,
      x: o.hx + (o.x - o.hx) * easeInOut(q) + sway * o.w * 0.13,
      // It grows as it comes nearer, up from its foot.
      y:
        hy +
        (o.y - hy) * e -
        (TALL / 2) * o.w * grow * (1 - q) -
        ahead +
        hover +
        tug,
      s: o.s0 + grow,
      lean:
        (Math.sin((t - o.go) / 520 + o.ph + 0.7) *
          0.075 *
          (1 - q) *
          Math.min(1, q * 6) +
          Math.sin((t - o.go) / 640 + o.ph) * 0.01 * Math.min(1, q * 6)) *
        rest,
      turn: turned(o, t),
      // The paper fills with light as the flame takes hold.
      heat: clamp(0.5 + (0.5 * t) / o.go, 0, 1),
    };
  }

  // How far they have floated off, once their numbers have left them.
  let away = 0;
  function step(t, dt) {
    const s = dt / 1000,
      cam = easeInOut(clamp((t - look[0]) / (look[1] - look[0]), 0, 1)),
      slide = (l, y) => (l.cv.style.transform = `translateY(${y}px)`);
    slide(sky, cam * UP);
    slide(hills, cam * SINK);
    slide(lake, cam * SINK);

    /* far lanterns */
    back.begin(t, dt);
    const b = back.g;
    for (const o of far) {
      const y = (o.sy =
        o.y - (o.v * t) / 1000 + cam * o.drop - away * (H * 0.16 + o.w * 5));
      o.sx =
        o.x +
        Math.sin(t / 1300 + o.ph) * o.w * 0.5 +
        (t / 1000) * o.v * 0.18 * side;
      if (y < -H * 0.1 || y > H * 1.1) continue;
      const w = o.q * o.spr.w;
      b.globalAlpha = o.a * (0.88 + 0.12 * Math.sin(t / 160 + o.ph));
      b.drawImage(o.spr.cv, o.sx - w / 2, y - w / 2, w, w);
    }
    b.globalAlpha = 1;

    over.begin(t, dt);
    g.fillStyle = "#ffd9a0";
    for (const f of motes) {
      const y = (((f.y - (f.v * t) / 1000 + cam * H * 0.5) % H) + H) % H;
      g.globalAlpha = 0.3 + 0.28 * Math.sin(t / 210 + f.ph * 3);
      g.beginPath();
      g.arc(f.x + Math.sin(t / 900 + f.ph) * H * 0.012, y, f.r, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    const now = heroes.map((o) => {
      const p = (o.held ? rising : floating)(o, t, cam),
        flick =
          1 +
          0.05 * Math.sin(t / 47 + o.ph) * Math.sin(t / 83) +
          0.03 * Math.sin(t / 29 + o.ph),
        // The flame flares up as the number comes round.
        flare = t < o.lock ? 0 : Math.exp(-(t - o.lock) / 240);
      if (!o.done && t >= o.lock) {
        o.done = true;
        for (let i = 0; i < 9; i++) {
          const a = rnd(0, TAU);
          add({
            k: "glint",
            x: o.x + Math.cos(a) * o.w * rnd(0.52, 0.78),
            y: o.y + Math.sin(a) * o.w * rnd(0.6, 0.88),
            s: o.w * rnd(0.025, 0.06),
            a: rnd(0, 1),
            c: pick(["#fffdf4", "#fff1cf"]),
            life: rnd(260, 520),
          });
        }
      }
      p.y -= away * H * o.leave;
      return { o, p, flick, flare };
    });
    // Hers is the nearest, in front of the others.
    const drawn = [...now].sort((a, b) => a.o.held - b.o.held);

    /* every light again in the water, broken up by the ripples */
    const shore = SHORE + cam * SINK,
      wave = (x, y, w, h, a, ph) => {
        g.globalAlpha = a;
        const m = Math.sin(t / 240 + ph) * w * 0.12;
        g.drawImage(shine.cv, x + m - w / 2, y - h / 2, w, h);
      };
    for (const o of far) {
      if (o.w < H * 0.014 || o.sy > shore) continue;
      const y = shore + (shore - o.sy) * 0.34 + o.w * 0.3;
      if (y > H * 1.03) continue;
      for (let i = 0; i < 3; i++)
        wave(
          o.sx,
          y + i * o.w * 0.5,
          o.w * (1.3 - i * 0.25),
          o.w * 0.3,
          o.a * (0.5 - i * 0.13),
          o.ph + i * 1.9,
        );
    }
    for (const { o, p, flick } of now) {
      const near = p.s,
        high = clamp((shore - p.y) / H, 0, 1);
      for (let i = 0; i < 11; i++) {
        const y = shore + H * (0.012 + 0.0255 * i);
        if (y > H * 1.02) break;
        wave(
          p.x,
          y,
          o.w *
            p.s *
            (0.42 + 0.075 * i) *
            (0.86 + 0.14 * Math.sin(t / 130 + i * 2.3 + o.ph)),
          H * (0.012 + 0.0012 * i),
          0.75 *
            near ** 0.4 *
            p.heat *
            flick *
            (1 - high * 0.45) *
            (i % 2 ? 0.62 : 1),
          o.ph + i * 1.7,
        );
      }
    }
    g.globalAlpha = 1;

    /* light first, so that no lantern's light lies over its neighbour's paper */
    for (const { o, p, flick, flare } of now) {
      const r = o.w * 1.5 * p.s * (0.94 + 0.06 * flick + 0.16 * flare);
      g.globalAlpha = Math.min(1, 0.42 * p.heat * flick + 0.25 * flare);
      g.drawImage(o.halo.cv, p.x - r, p.y + o.w * p.s * 0.16 - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;

    /* embers from the flame */
    sparks = sparks.filter((q) => (q.age += dt) < q.life);
    for (const q of sparks) {
      q.x += (q.vx + Math.sin(q.age / 90 + q.ph) * 12) * s;
      q.y += q.vy * s;
      g.globalAlpha = 1 - q.age / q.life;
      g.fillStyle = "#ffe0a3";
      g.beginPath();
      g.arc(q.x, q.y, q.r, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    for (const { o, p, flick, flare } of drawn) {
      const w = o.w,
        foot = (TALL / 2) * w;
      if (o.held && p.q > 0 && p.q < 1 && (o.spark += dt) > 55) {
        o.spark = 0;
        ember(p.x + rnd(-0.1, 0.1) * w * p.s, p.y + foot * p.s, w * p.s);
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.lean);
      g.scale(p.s * (0.93 + 0.07 * p.heat), p.s);
      put(g, o.lit, 0, 0);
      // Dim until the flame has taken hold.
      if (p.heat < 1) {
        g.globalAlpha = 0.55 * (1 - p.heat);
        g.fillStyle = "#2a1c33";
        paperPath(g, w);
        g.fill();
        g.globalAlpha = 1;
      }
      // The seams of the paper go round with it.
      g.strokeStyle = "#7a1d12";
      g.lineWidth = w * 0.0065;
      for (let i = 0; i < 4; i++) {
        const a = p.turn + ((i + 0.5) * TAU) / 4,
          c = Math.cos(a);
        if (c < 0.04) continue;
        g.globalAlpha = 0.3 * Math.min(1, c * 2.2);
        g.beginPath();
        for (let j = 0; j <= 16; j++) {
          const v = j / 16;
          g.lineTo(
            girth(v) * w * Math.sin(a),
            (v - 0.5) * TALL * w - (0.62 + 0.38 * v) * LIFT * w * c,
          );
        }
        g.stroke();
      }
      /* the flame, and its light on the paper around it */
      g.globalCompositeOperation = "lighter";
      const h = w * 0.62 * (0.9 + 0.1 * flick);
      g.globalAlpha = clamp(0.12 * p.heat * flick + 0.26 * flare, 0, 1);
      g.save();
      paperPath(g, w);
      g.clip();
      g.drawImage(o.heart.cv, -h, foot * 0.72 - h, h * 2, h * 2);
      g.restore();
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = p.heat;
      g.save();
      g.translate(0, foot + w * 0.05);
      g.scale(1, 0.9 + 0.35 * (flick - 0.9) + 0.3 * flare);
      put(g, o.flame, 0, 0);
      g.restore();
      g.restore();

      /* the number, written on the paper */
      const R = 0.5 * w,
        flat = easeInOut(clamp((t - o.lock) / (D * 0.96 - o.lock), 0, 1));
      let seen = 0;
      for (const d of o.digits) {
        const a = p.turn + d.x / R,
          c = Math.cos(a);
        seen = Math.max(seen, c);
        // Pressed flat at the end, so it leaves the paper as an ordinary number.
        const x = R * Math.sin(a),
          fx = x + (d.x - x) * flat,
          fc = Math.max(0.001, c + (1 - c) * flat);
        d.el.style.transform = `translateX(${fx - d.x}px) scaleX(${fc})`;
        d.el.style.opacity = clamp(c * 3, 0, 1);
      }
      o.box.style.visibility = seen > 0 ? "visible" : "hidden";
      o.box.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.lean}rad) scale(${p.s}) translateY(${0.06 * w}px)`;
    }
    /* the girl and her boat, rocking a little */
    const down = cam * NEAR;
    if (FEET + down - R * 11 < H) {
      const { o, p } = now[first];
      g.save();
      g.translate(boatX, H * 0.95 + down + Math.sin(t / 700) * H * 0.002);
      g.rotate(Math.sin(t / 620) * 0.007);
      girl(
        g,
        0,
        FEET - H * 0.95,
        R,
        [o.w * o.s0 * (HOOP + 0.01), R * 10.3],
        easeOut(clamp((t - o.go) / 380, 0, 1)),
        p.heat * (0.3 + 0.7 * Math.exp(-p.q * 3.6)),
        t,
      );
      put(g, boat, 0, -H * 0.062);
      g.restore();
      // The water that laps at the boat, dark below it and lit along the edge.
      const line = H * 0.958 + down,
        lap = (i) => line + Math.sin(t / 330 + i * 1.3) * H * 0.0022;
      g.beginPath();
      g.moveTo(boatX - BOAT * 0.5, H * 1.02 + down);
      for (let i = 0; i <= 20; i++)
        g.lineTo(boatX + (i / 20 - 0.5) * BOAT, lap(i));
      g.lineTo(boatX + BOAT * 0.5, H * 1.02 + down);
      g.fillStyle = under;
      g.fill();
      for (let i = 0; i < 9; i++) {
        const q = (i - 4) / 4;
        wave(
          boatX + q * BOAT * 0.36,
          lap(i * 2) + H * 0.004 + (i % 3) * H * 0.011,
          H * (0.13 - 0.05 * Math.abs(q)),
          H * 0.011,
          (0.62 - 0.3 * Math.abs(q)) * p.heat * Math.exp(-p.q * 2.5),
          i * 2.1,
        );
      }
      g.globalAlpha = 1;
    }
    fly(dt);
  }

  // The scene lives on after the draw, while the lanterns rise out of the picture.
  root.floatOff = (ms) => {
    const t0 = performance.now();
    let last = t0;
    const loop = (now) => {
      if (!root.isConnected || now - t0 > ms) return;
      const q = Math.max(0, now - t0) / ms;
      away = q ** 1.7;
      step(D + q * ms, Math.min(50, Math.max(0, now - last)));
      last = now;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  return { step };
}
