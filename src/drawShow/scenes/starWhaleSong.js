// What happens in the sky while the whale of stars swims there and our view of it stands still:
// it sings, and its song goes out in rings of star dust that make the stars flare up and wake the
// northern lights; then stars fall into the sea of clouds, and out of each splash leap the calves
// and the fish that go with it. All in the space of the picture, like starWhaleShow.js.
import { sheet, TAU } from "../paintKit.js";
import { lerp, lin, rad, smooth, span } from "./kit.js";
import { dice, spark } from "./starWhaleArt.js";

/* ---------- the song ---------- */

/** Where it comes from, how long a ring takes (ms), how far it goes. */
const MOUTH = [250, 300],
  RING_MS = 1900,
  REACH = 1750;
const r1 = dice(12),
  NOTES = Array.from({ length: 520 }, () => [r1(0, TAU), (r1() + r1() + r1() - 1.5) * 34, r1(0.9, 2.1), r1(0.4, 1)]),
  FLARES = Array.from({ length: 110 }, () => [r1(-300, 1980), r1(-30, 620), r1(1.6, 3.6)]);
const NOTE_INK = [0.72, 0.88, 1];

/** The rings `since` ms after the first; gaps: when each begins. */
export function paintSong(g, since, gaps, dust, thin) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const at of gaps) {
    const q = (since - at) / RING_MS;
    if (q <= 0 || q >= 1) continue;
    const R = 40 + REACH * (1 - (1 - q) ** 1.5),
      o = Math.min(1, q * 8) * (1 - q) ** 1.3;
    for (const [w, a] of [[70, 0.07], [22, 0.16], [3, 0.6]]) {
      g.globalAlpha = o * a;
      g.strokeStyle = "rgb(140,204,255)";
      g.lineWidth = w;
      g.beginPath();
      g.arc(...MOUTH, R, 0, TAU);
      g.stroke();
    }
    for (let i = 0; i < NOTES.length * thin; i++) {
      const [a, d, s, v] = NOTES[i],
        x = MOUTH[0] + Math.cos(a) * (R + d),
        y = MOUTH[1] + Math.sin(a) * (R + d);
      if (y > 800 || y < -60) continue;
      if (dust) dust.add(x, y, s, NOTE_INK, o * v, i % 11 === 0);
      else {
        g.globalAlpha = o * v;
        spark(g, x, y, s, "184,224,255", i % 11 === 0);
      }
    }
    // The stars it passes flare up.
    for (const [x, y, s] of FLARES) {
      const d = R - Math.hypot(x - MOUTH[0], y - MOUTH[1]),
        e = d < 0 ? Math.exp(-((d / 26) ** 2)) : Math.exp(-((d / 170) ** 2));
      if (e < 0.04) continue;
      g.globalAlpha = e * Math.min(1, (1 - q) * 1.6);
      spark(g, x, y, s * (0.7 + e), "255,255,255", true);
    }
  }
  g.restore();
}

/* ---------- the northern lights ---------- */

const LIGHTS = [
  // y of the lower edge, height, how it waves, colours from the edge up
  { y: 236, h: 330, a: 40, f: 1.1, s: 0.5, o: 0.95, c: ["110,150,255", "120,96,255", "150,84,240"] },
  { y: 326, h: 400, a: 54, f: 0.8, s: -0.36, o: 1, c: ["96,240,226", "60,190,235", "96,110,250"] },
];
/** Curtains of light from x0 to x1; draw(g, t, o, come), come: how far from the left they are awake. */
export function northernLights(x0, x1) {
  const w = x1 - x0,
    Q = 0.25, // they are soft: a quarter of the size will do
    top = -120,
    h = 620,
    s = sheet(w, h, Q),
    strips = LIGHTS.map(({ c }) => {
      const p = sheet(1, 128, 1);
      p.g.fillStyle = lin(p.g, 0, 0, 0, 128, [[0, `rgba(${c[2]},0)`], [0.36, `rgba(${c[2]},.34)`], [0.62, `rgba(${c[1]},.6)`], [0.8, `rgba(${c[0]},.85)`], [0.9, `rgba(${c[0]},.34)`], [1, `rgba(${c[0]},0)`]]);
      p.g.fillRect(0, 0, 1, 128);
      return p.cv;
    });
  return (g, t, o, come) => {
    if (o <= 0 || come <= 0) return;
    const step = 7,
      front = lerp(-0.15, 1.15, come);
    s.g.clearRect(0, 0, w, h);
    s.g.globalCompositeOperation = "lighter";
    LIGHTS.forEach((l, i) => {
      for (let x = 0; x < w; x += step) {
        const u = x / 1672,
          a = u * TAU * l.f + t * l.s + i * 2,
          fold = Math.sin(a) + 0.45 * Math.sin(a * 2.3 + t * 0.4),
          // Folds and rays that wander along it.
          ray = 0.62 + 0.24 * Math.sin(u * 46 + t * 1.7 + i) + 0.14 * Math.sin(u * 103 - t * 2.3),
          body = 0.68 + 0.32 * Math.sin(u * 5.3 - t * 0.5 + i * 2.4),
          awake = smooth(span(front - x / w, 0, 0.18));
        if (!awake) continue;
        const H = l.h * (0.72 + 0.28 * Math.sin(u * 9 + t * 0.8 + i)) * (0.5 + 0.5 * awake);
        s.g.globalAlpha = l.o * ray * body * awake;
        s.g.drawImage(strips[i], x, l.y + fold * l.a - H - top, step, H);
      }
    });
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = o;
    g.drawImage(s.cv, x0, top, w, h);
    g.restore();
  };
}

/* ---------- the falling stars ---------- */

/** Where they fall into the clouds, and when (ms after the first): [x, y, at, size]. */
const FALLS = [
  [1090, 738, 0, 1],
  [430, 762, 230, 1.15],
  [1500, 730, 430, 1.25],
  [1300, 752, 760, 0.9],
  [1640, 726, 960, 1.1],
  [250, 742, 1130, 0.85],
  [1690, 738, 1330, 0.95],
];
const DROP = 430,
  LEAP = 1250;
/** When the last of them has come to its place. */
export const FALL_MS = 1330 + DROP + LEAP + 500;
const r2 = dice(77),
  CROWN = Array.from({ length: 90 }, () => {
    const a = -Math.PI / 2 + (r2() + r2() - 1) * 1.15,
      v = r2(120, 470);
    return [Math.cos(a) * v, Math.sin(a) * v, r2(0.8, 2.3), r2(0.5, 1), r2() < 0.12];
  }),
  CROWN_INK = [0.78, 0.92, 1];

/** The stars that fall, `since` ms after the first. */
export function paintFalls(g, since, dust, thin) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const [x, y, at, size] of FALLS) {
    const t = since - at;
    if (t <= 0 || t > DROP + 1500) continue;
    // Down from the upper right, with a tail of light.
    const q = t / DROP,
      way = (u) => [x + 600 * (1 - u), y - 860 * (1 - u)];
    if (q < 1.35) {
      const [a, b] = way(Math.min(1, q)),
        [c, d] = way(Math.max(-0.1, q - 0.42)),
        l = Math.hypot(a - c, b - d) || 1,
        nx = -(b - d) / l,
        ny = (a - c) / l,
        o = 1 - span(q, 1, 1.35);
      for (const [w, col, k] of [[15, "80,150,255", 0.35], [5.5, "170,220,255", 0.8], [2.2, "255,255,255", 1]]) {
        g.globalAlpha = o * k;
        g.fillStyle = lin(g, c, d, a, b, [[0, `rgba(${col},0)`], [1, `rgba(${col},1)`]]);
        g.beginPath();
        g.moveTo(c, d);
        g.lineTo(a + nx * w * size * 0.5, b + ny * w * size * 0.5);
        g.lineTo(a - nx * w * size * 0.5, b - ny * w * size * 0.5);
        g.fill();
      }
      if (q < 1) {
        g.globalAlpha = 1;
        spark(g, a, b, 9 * size, "255,255,255", true);
      }
    }
    const p = (t - DROP) / 1000;
    if (p <= 0) continue;
    // A flash in the clouds, and rings that run out over them.
    const flash = Math.exp(-p * 4.2);
    g.save();
    g.translate(x, y);
    g.scale(1, 0.42);
    g.globalAlpha = flash;
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 230 * size, [[0, "rgba(235,248,255,.95)"], [0.2, "rgba(150,214,255,.6)"], [1, "rgba(70,140,255,0)"]]);
    g.fillRect(-240, -240, 480, 480);
    g.scale(1, 0.55);
    for (const late of [0, 0.16]) {
      const u = (p - late) / 0.95;
      if (u <= 0 || u >= 1) continue;
      g.globalAlpha = (1 - u) ** 1.4 * 0.85;
      g.strokeStyle = "rgb(190,232,255)";
      g.lineWidth = 5 * (1 - u) + 1;
      g.beginPath();
      g.arc(0, 0, 230 * size * (1 - (1 - u) ** 2), 0, TAU);
      g.stroke();
    }
    g.restore();
    // A crown of star dust.
    if (p < 1.4)
      for (let i = 0; i < CROWN.length * thin; i++) {
        const [vx, vy, s, v, glint] = CROWN[i],
          o = v * (1 - p / 1.4),
          X = x + vx * size * p * 0.8,
          Y = y + vy * size * p + 270 * p * p;
        if (Y > y + 30) continue;
        if (dust) dust.add(X, Y, s * size, CROWN_INK, o, glint);
        else {
          g.globalAlpha = o;
          spark(g, X, Y, s * size, "200,235,255", glint);
        }
      }
  }
  g.restore();
}

/** Which star each fish of the shoal comes from, and each calf. */
const starOf = (x) => (x < 960 ? 0 : x < 1260 ? 3 : x < 1420 ? 4 : 6);
const CALF_STAR = [0, 2];
/**
 * On the way from the clouds to its place X, Y, `since` ms after the first star fell: where it is,
 * how it is turned (0: to the left) and how much larger; null before it is out. nth: of its shoal.
 */
export function leap(since, X, Y, nth, calf = false) {
  const [x, y, at] = FALLS[calf ? CALF_STAR[nth] : starOf(X)],
    u = (since - at - DROP - (calf ? 0 : 40 + ((nth * 3) % 7) * 75)) / LEAP;
  if (u <= 0) return null;
  if (u >= 1) return { x: X, y: Y, turn: 0, more: 1, home: 1 };
  const e = 1 - (1 - u) ** 1.7,
    from = [x + (calf ? 0 : ((nth * 37) % 150) - 60), y + 20],
    mid = [lerp(from[0], X, 0.42), Math.min(Y, y - 160) - (calf ? 95 : 70 + ((nth * 53) % 170))],
    n = 1 - e,
    dx = 2 * n * (mid[0] - from[0]) + 2 * e * (X - mid[0]),
    dy = 2 * n * (mid[1] - from[1]) + 2 * e * (Y - mid[1]),
    home = smooth(span(u, 0.55, 1));
  return {
    x: n * n * from[0] + 2 * n * e * mid[0] + e * e * X,
    y: n * n * from[1] + 2 * n * e * mid[1] + e * e * Y,
    turn: Math.atan2(-dy, -dx) * (1 - home),
    more: 1 + (calf ? 0.45 : 0.6) * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - home),
    home,
  };
}

/** Fish that leap out of the clouds at the left, over them, and in again: [star, dx, height, size, late]. */
const OVER = [
  [1, -330, 250, 2.1, 0], [1, -290, 200, 1.6, 90], [1, -370, 215, 1.8, 170], [1, -250, 160, 1.3, 230], [1, -400, 170, 1.4, 300],
  [5, -300, 220, 1.9, 0], [5, -260, 165, 1.5, 110], [5, -350, 180, 1.6, 200],
];
/** They are drawn by fish(g, x, y, size, turn, bend). */
export function paintLeapers(g, since, fish) {
  for (const [i, [star, dx, h, size, late]] of OVER.entries()) {
    const [x, y, at] = FALLS[star],
      u = (since - at - DROP - late) / 1050;
    if (u <= 0 || u >= 1) continue;
    const X = x + dx * u,
      Y = y + 30 - h * 4 * u * (1 - u);
    g.save();
    g.globalAlpha = Math.min(1, u * 9, (1 - u) * 9);
    fish(g, X, Y, size, Math.atan2(h * 4 * (1 - 2 * u), -dx), Math.sin(since / 70 + i * 1.7));
    g.restore();
  }
}
