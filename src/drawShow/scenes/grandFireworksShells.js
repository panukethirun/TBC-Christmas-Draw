// The stars of the grand fireworks (grandFireworks.js). Every star is a row of numbers and its
// way is a formula, so the graphics card can draw thousands of them with their trails
// (grandFireworksSky.js). Lengths are in heights of the stage, y upwards from the water; times
// in seconds; colours are light, and may go over 1.
import { rnd, TAU } from "../paintKit.js";

/** Numbers per star: x y mode at | vx vy vz life | colour width | colour change | drag fall
    trail glitter | seed bright swirl - */
export const STRIDE = 24;

/** The light of a colour of the page. */
export const lightOf = (hex, q = 1) =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.1 * q);

// Nothing here is bright orange or yellow: those are colours of the wristbands.
export const LIGHT = {
  silver: [0.92, 0.97, 1.05],
  cream: [1.05, 0.95, 0.8],
  champagne: [1.0, 0.86, 0.68],
  emerald: [0.05, 0.95, 0.42],
  mint: [0.35, 1.0, 0.72],
  wine: [1.0, 0.07, 0.2],
  rose: [1.0, 0.32, 0.48],
  ice: [0.28, 0.66, 1.1],
  violet: [0.55, 0.34, 1.1],
};

/**
 * Stars that go up together: add(star) takes one, done() gives the block for show.fire().
 * at: when it starts, on the clock of the show. lights: flashes that light the land.
 */
export function block(at, lights = []) {
  const rows = [];
  let end = 0;
  return {
    add({
      x,
      y,
      t = 0,
      vx = 0,
      vy = 0,
      vz = 0,
      life = 1.5,
      c = LIGHT.silver,
      c2 = c,
      w = 1.6,
      change = 9,
      drag = 2.4,
      fall = 0.1,
      trail = 0.2,
      glitter = 0,
      bright = 1,
      mode = 0,
      swirl = 0,
    }) {
      rows.push(
        x, y, mode, t,
        vx, vy, vz, life,
        c[0], c[1], c[2], w,
        c2[0], c2[1], c2[2], change,
        drag, fall, trail, glitter,
        Math.random(), bright, swirl, 0,
      );
      end = Math.max(end, t + life + trail);
    },
    light: (l) => lights.push(l),
    done: () => ({
      at,
      data: new Float32Array(rows),
      n: rows.length / STRIDE,
      end,
      lights,
    }),
  };
}

/** Where a star is s seconds after it set off; the same formula is in the shader. */
export function place(d, i, s) {
  if (s < 0) s = 0;
  if (d[i + 2] > 0.5) {
    let q = Math.min(1, s / d[i + 6]);
    q = q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2;
    const dx = d[i + 4] - d[i],
      dy = d[i + 5] - d[i + 1],
      b = Math.sin(Math.PI * q) * d[i + 22];
    return [d[i] + dx * q - dy * b, d[i + 1] + dy * q + dx * b];
  }
  const k = d[i + 16],
    e = (1 - Math.exp(-k * s)) / k;
  return [
    d[i] + d[i + 4] * e,
    d[i + 1] + d[i + 5] * e - (d[i + 17] * (s - e)) / k,
  ];
}

/** n directions spread evenly over a ball, a little shaken. */
function ball(n, shake) {
  const turn = rnd(0, TAU);
  return Array.from({ length: n }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - z * z),
      a = turn + i * 2.39996;
    return [r * Math.cos(a), z, r * Math.sin(a)].map(
      (v) => v + rnd(-shake, shake),
    );
  });
}

/**
 * A shell that opens into a ball of radius r. half: only its upper half, for one that opens on
 * the water. ring: a flat ring instead, tilted. o goes to the stars as it is.
 */
export function shell(b, { x, y, t = 0, r, n, shake = 0.05, half, ring, flash = 1, ...o }) {
  const drag = o.drag ?? 2.6,
    life = o.life ?? 1.6,
    v = (r * drag) / (1 - Math.exp(-drag * life)),
    c = o.c ?? LIGHT.silver;
  const dirs = ring
    ? Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU,
          X = Math.cos(a),
          Y = Math.sin(a) * ring[0];
        return [
          X * Math.cos(ring[1]) - Y * Math.sin(ring[1]),
          X * Math.sin(ring[1]) + Y * Math.cos(ring[1]),
          Math.sin(a),
        ];
      })
    : ball(half ? n * 2 : n, shake).filter((d) => !half || d[1] > 0.02);
  for (const [X, Y, Z] of dirs)
    b.add({
      ...o,
      x,
      y,
      t,
      vx: X * v,
      vy: Y * v,
      vz: Z,
      drag,
      life: life * rnd(0.82, 1.08),
    });
  if (flash) b.light({ t, x, y, c, p: flash * r * 2.2 });
}

/** The comet that carries a shell from x0, y0 up to x, y in `rise` seconds, open there at t. */
export function climb(b, { x0, y0 = 0, x, y, t, rise = 0.55, drag = 1.7, w = 2, c = LIGHT.cream, trail = 0.34, bright = 1 }) {
  const e = (1 - Math.exp(-drag * rise)) / drag;
  b.add({
    x: x0,
    y: y0,
    t: t - rise,
    vx: (x - x0) / e,
    vy: (y - y0) / e,
    drag,
    fall: 0,
    life: rise,
    trail,
    glitter: 1,
    w,
    c,
    bright,
  });
}

/** Comets thrown up in a fan from a boat at x. */
export function fan(b, { x, t = 0, n = 7, spread = 0.9, lean = 0, h = 0.5, gap = 0, ...o }) {
  for (let i = 0; i < n; i++) {
    const q = n > 1 ? i / (n - 1) - 0.5 : 0,
      a = lean + q * spread,
      drag = 1.5,
      life = o.life ?? 0.95,
      v = (h * (1 - 0.35 * Math.abs(q)) * drag) / (1 - Math.exp(-drag * life));
    b.add({
      drag,
      fall: 0.22,
      trail: 0.42,
      glitter: 1,
      w: 1.9,
      ...o,
      life,
      x,
      y: 0.004,
      t: t + i * gap,
      vx: Math.sin(a) * v,
      vy: Math.cos(a) * v,
    });
  }
  b.light({ t, x, y: 0.05, c: o.c ?? LIGHT.silver, p: 0.12 });
}

/** Low fountains from the boats, for `last` seconds. */
export function fountains(b, { at, t = 0, last, h = 0.13, c = [LIGHT.silver, LIGHT.mint], each = 26, w = 1.9 }) {
  at.forEach((x, i) => {
    for (let n = 0; n < each * last; n++) {
      const drag = 1.6,
        life = rnd(0.6, 0.95),
        a = rnd(-0.3, 0.3);
      b.add({ x, y: 0.004, t: t + (n / each) * rnd(0.98, 1.02), vx: Math.sin(a) * h * 2.6, vy: h * rnd(3, 4.4), drag, fall: 0.55, life, trail: 0.16, glitter: 1, w, c: c[i % c.length], bright: 0.8 });
    }
  });
}

/** A thousand flowers: small shells that open everywhere on a ball at once, a moment later. */
export function thousand(b, { x, y, t = 0, r, n = 34, each = 20, size = 0.085, after = 0.42, colours, life = 0.9 }) {
  ball(n, 0.12).forEach(([X, Y], i) => {
    const px = x + X * r,
      py = y + Y * r,
      c = colours[i % colours.length];
    b.add({ x, y, t, mode: 1, vx: px, vy: py, vz: after, life: after, trail: 0.12, w: 0.9, c: LIGHT.cream, bright: 0.5 });
    shell(b, { x: px, y: py, t: t + after + rnd(0, 0.16), r: size * rnd(0.8, 1.25), n: each, c, life: life * rnd(0.8, 1.1), trail: 0.14, w: 1.15, drag: 3.4, fall: 0.06, flash: i % 5 ? 0 : 0.6 });
  });
}

/** Specks that flash here and there inside a ball while they sink. */
export function crackle(b, { x, y, t = 0, r, n, over = 1, c = LIGHT.silver, w = 1.7, life = 0.7, bright = 1.4 }) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU),
      q = Math.sqrt(rnd(0.1, 1)) * r;
    b.add({
      x: x + Math.cos(a) * q,
      y: y + Math.sin(a) * q,
      t: t + rnd(0, over),
      vy: -0.02,
      drag: 1,
      fall: 0.12,
      life: life * rnd(0.6, 1.3),
      trail: 0.02,
      glitter: 2,
      w,
      c,
      bright,
    });
  }
}
