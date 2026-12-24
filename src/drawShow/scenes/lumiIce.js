// What Lumi's magic is made of (lumi.js, lumiReveal.js): the ball of light between her hands, the
// burst of crystal before her palm, flakes of ice, the ribbon of light, and figures cut in ice.
import { clamp, rnd, TAU } from "../paintKit.js";
import { paintFigures } from "./jarReveal.js";
import { lerp, lin, pic, poly, rad } from "./kit.js";

export const ICE = {
  white: "#f7fdff",
  pale: "#cfeeff",
  sky: "#8fcdf7",
  blue: "#5c9ff0",
  peri: "#6f7ff0",
  violet: "#a18cf5",
  deep: "#3a56b8",
  navy: "#16285e",
};

/** A long crystal pointing up from 0, 0: its two sides take the light differently. */
export function crystal(g, l, w, [lit, low] = [ICE.pale, ICE.blue], at = 0.62) {
  g.fillStyle = lit;
  poly(g, [[0, 0], [-w / 2, -l * at], [0, -l]]);
  g.fill();
  g.fillStyle = low;
  poly(g, [[0, 0], [w / 2, -l * at], [0, -l]]);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.85)";
  g.lineWidth = Math.max(0.5, w * 0.06);
  g.beginPath();
  g.moveTo(0, -l * 0.08);
  g.lineTo(0, -l);
  g.stroke();
}

const glowAt = (g, r, rgb, a) => {
  g.fillStyle = rad(g, 0, 0, 0, 0, 0, r, [
    [0, `rgba(${rgb},${a})`],
    [0.35, `rgba(${rgb},${a * 0.42})`],
    [1, `rgba(${rgb},0)`],
  ]);
  g.fillRect(-r, -r, r * 2, r * 2);
};

/** A flake of ice with six equal arms, r to their tips. */
export const iceFlake = (r, k, glow = 0.3) =>
  pic(r * 2.8, r * 2.8, r * 1.4, r * 1.4, k, (g) => {
    if (glow) glowAt(g, r * 1.4, "120,150,255", glow);
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i / 6) * TAU);
      g.strokeStyle = ICE.blue;
      g.lineWidth = r * 0.07;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r * 0.8);
      g.stroke();
      for (const [y, l] of [
        [0.28, 0.24],
        [0.5, 0.3],
      ])
        for (const m of [-1, 1]) {
          g.save();
          g.translate(0, -r * y);
          g.rotate(m * 0.95);
          crystal(g, r * l, r * 0.1, [ICE.pale, ICE.peri]);
          g.restore();
        }
      g.translate(0, -r * 0.64);
      crystal(g, r * 0.36, r * 0.17, [ICE.pale, ICE.peri], 0.5);
      g.restore();
    }
    g.strokeStyle = ICE.white;
    g.lineWidth = r * 0.025;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.moveTo(0, 0);
      g.lineTo(Math.sin(a) * r * 0.7, -Math.cos(a) * r * 0.7);
    }
    g.stroke();
    glowAt(g, r * 0.35, "255,255,255", 0.95);
  });

/** The burst before her palm: crystals of every length round a white-hot middle. */
export const iceBurst = (r, k) =>
  pic(r * 2.6, r * 2.6, r * 1.3, r * 1.3, k, (g) => {
    glowAt(g, r * 1.3, "110,140,255", 0.5);
    glowAt(g, r * 0.8, "90,215,255", 0.7);
    const arms = 10;
    for (let ring = 0; ring < 3; ring++)
      for (let i = 0; i < arms; i++) {
        const a = ((i + [0, 0.5, 0.25][ring]) / arms) * TAU + rnd(-0.05, 0.05),
          far = [rnd(0.86, 1.08), rnd(0.62, 0.78), rnd(0.4, 0.56)][ring];
        g.save();
        g.rotate(a);
        g.strokeStyle = ring ? "rgba(190,235,255,.7)" : ICE.white;
        g.lineWidth = r * (ring ? 0.008 : 0.016);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -r * far * 0.8);
        g.stroke();
        const l = r * [0.42, 0.26, 0.24][ring] * rnd(0.85, 1.1);
        g.translate(0, -r * far + l);
        crystal(
          g,
          l,
          l * 0.3,
          [
            [ICE.sky, ICE.peri],
            [ICE.pale, ICE.violet],
            [ICE.pale, ICE.blue],
          ][ring],
          rnd(0.5, 0.68),
        );
        g.restore();
      }
    glowAt(g, r * 0.5, "160,240,255", 0.9);
    glowAt(g, r * 0.24, "255,255,255", 1);
  });

/** The ball of light, r its radius. */
export const iceBall = (r, k) => {
  const flake = iceFlake(r * 0.8, k, 0);
  return pic(r * 4, r * 4, r * 2, r * 2, k, (g) => {
    glowAt(g, r * 2, "110,170,255", 0.65);
    g.save();
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.clip();
    g.fillStyle = rad(g, -r * 0.2, -r * 0.2, 0, 0, 0, r, [
      [0, "#c9f6ff"],
      [0.45, "#58b8f2"],
      [0.8, "#4b6fe0"],
      [1, "#8f7bf0"],
    ]);
    g.fillRect(-r, -r, r * 2, r * 2);
    // Facets of the glass.
    for (let i = 0; i < 26; i++) {
      const a = rnd(0, TAU),
        d = r * rnd(0.2, 0.95),
        x = Math.cos(a) * d,
        y = Math.sin(a) * d,
        s = r * rnd(0.2, 0.5);
      g.fillStyle = i % 3 ? "rgba(220,247,255,.16)" : "rgba(60,50,190,.2)";
      poly(g, [
        [x, y],
        [x + rnd(-s, s), y + rnd(-s, s)],
        [x + rnd(-s, s), y + rnd(-s, s)],
      ]);
      g.fill();
    }
    g.drawImage(flake.cv, -flake.ox, -flake.oy, flake.w, flake.h);
    g.restore();
    g.strokeStyle = "rgba(224,246,255,.9)";
    g.lineWidth = r * 0.045;
    g.beginPath();
    g.arc(0, 0, r * 0.97, 0, TAU);
    g.stroke();
    g.fillStyle = "rgba(255,255,255,.8)";
    g.beginPath();
    g.ellipse(-r * 0.42, -r * 0.56, r * 0.26, r * 0.12, -0.7, 0, TAU);
    g.fill();
  });
};

/* ---------- the ribbon of light ---------- */

// Threads of the ribbon: [how far from its middle, phase, width, colour, how bright]
const THREADS = [
  [0, 0, 4.8, "70,100,255", 0.045],
  [0, 0, 3.7, "70,110,255", 0.06],
  [0, 0, 2.8, "76,130,255", 0.08],
  [0, 0, 2, "80,160,255", 0.12],
  [0, 0, 1.3, "80,180,255", 0.16],
  [0.62, 0, 0.34, "150,130,255", 0.7],
  [0.55, 2.2, 0.3, "80,205,255", 0.75],
  [0.44, 4.1, 0.16, "190,240,255", 0.9],
  [0.3, 5.3, 0.1, "255,255,255", 0.8],
  [0.08, 1, 0.17, "255,255,255", 1],
];
/**
 * Draws the part of a line from tail to head, w wide where it is widest. way(s) gives
 * [x, y, near] for s from 0 to 1; with side given, only what is near (1) or far (0) is drawn.
 * tones: other colours for the threads, as "r,g,b".
 */
export function ribbonOfLight(g, way, tail, head, w, t, { side, o = 1, tones } = {}) {
  if (head - tail < 0.002 || o <= 0) return;
  const n = Math.max(12, Math.ceil((head - tail) * 120)),
    p = Array.from({ length: n + 1 }, (_, i) => way(lerp(tail, head, i / n)));
  const norm = p.map((_, i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(n, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  // Thin at the tail, full shortly behind the head.
  const full = (i) => {
    const u = i / n;
    return w * Math.min(1, u * 1.7) ** 0.8 * Math.sqrt(Math.min(1, (1 - u) * 5.5));
  };
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i0 = 0; i0 < n; ) {
    // As far as it stays on the same side.
    const near = p[i0][2] ?? 1;
    let i1 = i0 + 1;
    while (i1 < n && (p[i1][2] ?? 1) === near) i1++;
    if (side === undefined || side === near)
      THREADS.forEach(([off, ph, wide, rgb, bright], k) => {
        const L = [],
          R = [];
        for (let i = i0; i <= i1; i++) {
          const f = full(i),
            d = off * f * Math.sin(i / 7 + ph - t / 130),
            h = (f * wide) / 2;
          L.push([p[i][0] + norm[i][0] * (d + h), p[i][1] + norm[i][1] * (d + h)]);
          R.push([p[i][0] + norm[i][0] * (d - h), p[i][1] + norm[i][1] * (d - h)]);
        }
        g.fillStyle = `rgba(${tones?.[k] ?? rgb},${bright})`;
        g.globalAlpha = o * (near ? 1 : 0.55);
        poly(g, [...L, ...R.reverse()]);
        g.fill();
      });
    i0 = i1;
  }
  g.restore();
}

/* ---------- figures cut in ice ---------- */

/**
 * A number of the page as if cut out of ice, to lie exactly over it: a picture with its origin
 * in the middle of the number's box.
 */
export function iceFigures(number, k) {
  const em = parseFloat(getComputedStyle(number).fontSize),
    flat = paintFigures(number, k, "#fff", false),
    m = em * 0.25,
    w = flat.w + m * 2,
    h = flat.h + m * 2;
  /** The figures filled with whatever paint(g) paints. */
  const cut = (paint) =>
    pic(w, h, w / 2, h / 2, k, (g) => {
      g.drawImage(flat.cv, -flat.ox, -flat.oy, flat.w, flat.h);
      g.globalCompositeOperation = "source-in";
      paint(g);
    });
  const all = (c) => cut((g) => ((g.fillStyle = c), g.fillRect(-w / 2, -h / 2, w, h))),
    edge = all("#123a86"),
    side = all("#4b86d8"),
    lip = all("#ffffff"),
    top = -em * 0.36,
    foot = em * 0.36,
    face = cut((g) => {
      g.fillStyle = lin(g, 0, top, 0, foot, [
        [0, "#ffffff"],
        [0.45, "#e3f5ff"],
        [1, "#9fd4fb"],
      ]);
      g.fillRect(-w / 2, -h / 2, w, h);
      // Broken planes inside the ice.
      const step = em * 0.21;
      for (let x = -w / 2; x < w / 2; x += step)
        for (let y = top - step; y < foot + step; y += step) {
          const a = [x + rnd(-0.3, 0.3) * step, y + rnd(-0.3, 0.3) * step],
            b = [x + step * rnd(0.7, 1.4), y + rnd(-0.3, 0.5) * step],
            c = [x + step * rnd(0, 0.9), y + step * rnd(0.8, 1.5)];
          g.fillStyle =
            Math.random() < 0.5
              ? `rgba(255,255,255,${rnd(0.2, 0.65)})`
              : `rgba(${Math.random() < 0.3 ? "150,140,250" : "84,160,240"},${rnd(0.1, 0.3)})`;
          poly(g, [a, b, c]);
          g.fill();
        }
      g.strokeStyle = "rgba(255,255,255,.75)";
      g.lineWidth = em * 0.006;
      for (let i = 0; i < 16; i++) {
        const x = rnd(-w / 2, w / 2);
        g.beginPath();
        g.moveTo(x, top);
        g.lineTo(x + rnd(-0.4, 0.4) * em, foot);
        g.stroke();
      }
    });
  return pic(w, h, w / 2, h / 2, k, (g) => {
    const lay = (s, x, y) => g.drawImage(s.cv, x - s.ox, y - s.oy, s.w, s.h);
    g.save();
    g.shadowColor = "rgba(8,24,70,.75)";
    g.shadowBlur = em * 0.09 * k;
    lay(edge, 0, em * 0.03);
    g.restore();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      lay(edge, Math.cos(a) * em * 0.02, Math.sin(a) * em * 0.02 + em * 0.018);
    }
    for (let i = 5; i > 0; i--) lay(side, 0, em * 0.006 * i);
    lay(lip, 0, -em * 0.005);
    lay(face, 0, 0);
  });
}
/** How the bare number of the page looks under and after those figures. */
export const ICE_INK =
  "color:#e6f6ff;text-shadow:0 .02em 0 #4b86d8,0 .035em 0 #123a86,0 .05em .1em #08184699";

let spare;
/** Draws something of many parts faded as one picture, so that they do not show through. */
export function faded(g, o, draw) {
  if (o <= 0) return;
  if (o >= 1) return draw(g);
  const { width, height } = g.canvas;
  spare ??= document.createElement("canvas").getContext("2d");
  if (spare.canvas.width !== width || spare.canvas.height !== height)
    Object.assign(spare.canvas, { width, height });
  spare.resetTransform();
  spare.clearRect(0, 0, width, height);
  spare.setTransform(g.getTransform());
  spare.save();
  draw(spare);
  spare.restore();
  g.save();
  g.resetTransform();
  g.globalAlpha *= o;
  g.drawImage(spare.canvas, 0, 0);
  g.restore();
}

/* ---------- snow and glints ---------- */

/** Specks of frost: add(x, y, o) and step(g, dt). */
export function frostDust(H) {
  let bits = [];
  return {
    add(x, y, { v = 0.2, up = 0, s = 1, life = 700, c = "#ffffff", vx = 0, vy = 0 } = {}) {
      const a = rnd(0, TAU),
        q = Math.sqrt(Math.random()) * v * H;
      bits.push({
        x,
        y,
        vx: Math.cos(a) * q + vx,
        vy: Math.sin(a) * q - up * H + vy,
        r: rnd(0.0016, 0.0044) * H * s,
        age: 0,
        life: life * rnd(0.6, 1.25),
        c,
        star: Math.random() < 0.35,
        ph: rnd(0, TAU),
      });
    },
    step(g, dt, fall = 0.12) {
      const sec = dt / 1000;
      bits = bits.filter((b) => (b.age += dt) < b.life);
      g.save();
      g.globalCompositeOperation = "lighter";
      for (const b of bits) {
        b.vx *= Math.exp(-2 * sec);
        b.vy = b.vy * Math.exp(-2 * sec) + fall * H * sec;
        b.x += b.vx * sec;
        b.y += b.vy * sec;
        const q = b.age / b.life;
        g.globalAlpha =
          clamp((1 - q) * 2, 0, 1) * (0.65 + 0.35 * Math.sin(b.age / 60 + b.ph));
        g.fillStyle = b.c;
        g.beginPath();
        if (b.star) {
          const r = b.r * 3;
          g.moveTo(b.x, b.y - r);
          g.quadraticCurveTo(b.x, b.y, b.x + r, b.y);
          g.quadraticCurveTo(b.x, b.y, b.x, b.y + r);
          g.quadraticCurveTo(b.x, b.y, b.x - r, b.y);
          g.quadraticCurveTo(b.x, b.y, b.x, b.y - r);
        } else g.arc(b.x, b.y, b.r, 0, TAU);
        g.fill();
      }
      g.restore();
    },
  };
}
