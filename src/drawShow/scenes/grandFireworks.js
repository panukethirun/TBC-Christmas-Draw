// The grand fireworks, for a special prize: one night over a lake, and all of it twice, in the
// sky and in the water. The last result goes dark and one spark falls from it to the lake, where
// it lights the lamps of a row of boats. Comets run along the row, shells open on the water, so
// that with their reflection they are whole, and volleys fill the sky. Then the night is still. A
// single comet climbs, we look up after it, and one giant shell opens; we draw back until all of
// it is in sight, with the mountains small below and everyone on the bank. Out of its sparks,
// which stay hanging in the sky, the number gathers. The lake stays behind the number and its
// colour, and the celebration (grandFireworksReveal.js) goes on over it.
// The stars are in grandFireworksShells.js, their painter in grandFireworksSky.js, and the land
// in grandFireworksLand.js.
import { clamp, paintGlow, pick, rnd, sheet, TAU } from "../paintKit.js";
import { layer, lerp, number, pic, play, putAt, smooth, span } from "./kit.js";
import { paintFigures } from "./jarReveal.js";
import { frostDust } from "./lumiIce.js";
import { skyPainter } from "./grandFireworksSky.js";
import { block, climb, crackle, fan, fountains, LIGHT, shell, thousand } from "./grandFireworksShells.js";

/** How long it takes, and in that time (ms): */
export const GRAND_FIRE_MS = 11000;
const SPARK = [150, 980], // a spark falls from the last result to the water
  WAVE = 1020, // comets run along the boats
  DOMES = 2080, // shells open on the water
  VOLLEY = 2420, // the sky fills
  HUSH = 4240, // the last comet leaves, and it is still
  GIANT = 7320, // the giant shell opens
  GATHER = [8750, 9850], // its sparks go to the figures
  FIGURES = [9500, 10150]; // which stand
/** How high it opens, far over everything before it, and how wide. */
const HIGH = 2.1,
  WIDE = 1.55;
/** The way up of the last comet: how long it takes (s), how it slows, and where it is at q (0–1). */
const CLIMB = (GIANT - HUSH) / 1000,
  SLOWS = 0.8,
  climbed = (q) => (HIGH * (1 - Math.exp(-SLOWS * CLIMB * q))) / (1 - Math.exp(-SLOWS * CLIMB));

/** How dark the sky is behind the number and its colour. */
export const QUIET = 0.5;
/** The picture at the end, and in the celebration. */
export const FAR = { zoom: 0.5, hor: 0.83 };

/** Where the picture is taken from: [ms, zoom, height of the water on the screen]. */
const WAY = [
  [0, 1.1, 0.8],
  [WAVE, 1.04, 0.82],
  [VOLLEY + 300, 0.84, 0.84],
  [HUSH, 0.78, 0.85],
  [GIANT, 0.9, 0.38 + HIGH * 0.9],
  [GIANT + 1100, 0.33, 0.91],
  [FIGURES[1], 0.35, 0.905],
  // Nearer again while the number stands, before its colour comes.
  [GRAND_FIRE_MS + 700, FAR.zoom, FAR.hor],
];
function camera(t) {
  let i = 1;
  while (i < WAY.length - 1 && t > WAY[i][0]) i++;
  const [a, b] = [WAY[i - 1], WAY[i]],
    q = span(t, a[0], b[0]),
    // Away from the giant it goes fast at first.
    e = a[0] === GIANT ? 1 - (1 - q) ** 3 : smooth(q),
    zoom = lerp(a[1], b[1], e);
  // The last comet draws the eye up after it, and stays in the same place on the screen.
  if (b[0] === GIANT)
    return { zoom, hor: lerp(a[2], 0.38 + climbed(q) * zoom, smooth(span(t, HUSH + 200, HUSH + 1050))) };
  return { zoom, hor: lerp(a[2], b[2], e) };
}

export const BOATS = Array.from({ length: 13 }, (_, i) => (i - 6) * 0.17);

/**
 * The sky, the lake and what burns over them. fire(block) sends stars up; draw(t, view) paints
 * the picture at t seconds into cv.
 */
function makeShow(W, H, k) {
  const sky = skyPainter();
  let blocks = [];
  sky.size(W * k, H * k);
  const show = {
    W,
    H,
    k,
    sky,
    cv: sky.cv,
    t: 0,
    root: null,
    view: { x: 0, ...FAR },
    /** Turns a spot of the stage (px) into one of the sky. */
    spot(x, y, v = show.view) {
      return [(x / W - 0.5) * (W / H) / v.zoom + v.x, (v.hor - y / H) / v.zoom];
    },
    fire(b) {
      sky.take(b, blocks);
      blocks.push(b);
    },
    draw(t, view = {}) {
      show.t = t;
      const v = Object.assign(show.view, view);
      blocks = blocks.filter((b) => t - b.at < b.end);
      // Every shell lights the land as it opens, and a little longer.
      const flash = [0, 0, 0],
        at = [0, 0];
      let all = 0;
      for (const b of blocks)
        for (const l of b.lights) {
          const a = t - b.at - l.t;
          if (a < 0 || a > 1.6) continue;
          const p = l.p * (Math.exp(-a / (l.slow ?? 0.16)) + 0.12 * (1 - a / 1.6));
          for (let i = 0; i < 3; i++) flash[i] += l.c[i] * p;
          at[0] += l.x * p;
          at[1] += l.y * p;
          all += p;
        }
      if (all) ((at[0] /= all), (at[1] /= all));
      sky.draw(
        {
          t,
          x: v.x,
          hor: v.hor,
          zoom: v.zoom,
          asp: W / H,
          flash,
          flashAt: at,
          bank: v.bank ?? 0,
          stars: v.stars ?? 1,
          quiet: v.quiet ?? 0,
          quietAt: v.quietAt ?? [0.5, 0.45],
        },
        blocks,
      );
    },
  };
  return show;
}
/** What the last scene was painted with, for the celebration to go on in the same picture. */
let set = null;
export const lastShow = (W, H) =>
  set && !set.sky.lost() && Math.abs(set.W - W) < 2 && Math.abs(set.H - H) < 2 ? set : null;
export const newShow = (W, H, k) => (set = makeShow(W, H, k));

/** The lamps on the boats, lit one after the other from the middle. */
export function lamps(at, over = 0, life = 9) {
  const b = block(at);
  for (const x of BOATS)
    b.add({ x, y: 0.006, mode: 1, vx: x, vy: 0.006, vz: 1, t: Math.abs(x) * over, life, trail: 0.01, w: 2.1, c: LIGHT.cream, bright: 0.8 });
  return b.done();
}

/** A giant shell of radius r: willows of glitter, a heart of colour and a ring round it. */
export function giant(b, { x, y, t, r, outer = [LIGHT.silver, LIGHT.champagne], heart = [LIGHT.emerald, LIGHT.ice], core = [LIGHT.rose, LIGHT.silver], ring = LIGHT.ice, n = 1150, life = 4.3, bright = 1 }) {
  shell(b, { x, y, t, r, n, c: outer[0], c2: outer[1], change: 0.8, life, drag: 1.75, fall: 0.13, trail: 0.95, glitter: 1, w: 2, bright: 0.62 * bright, flash: 1.5 });
  shell(b, { x, y, t, r: r * 0.68, n: n * 0.52, c: heart[0], c2: heart[1], change: 0.75, life: 2.1, drag: 2.1, trail: 0.34, w: 2.8, bright: 2 * bright, flash: 0 });
  shell(b, { x, y, t, r: r * 0.36, n: n * 0.24, c: core[0], c2: core[1], change: 0.9, life: 1.8, drag: 2.4, trail: 0.24, w: 2.5, bright: 2 * bright, flash: 0 });
  shell(b, { x, y, t: t + 0.05, r: r * 1.1, n: n * 0.1, ring: [0.3, -0.32], c: ring, life: 1.8, drag: 2, trail: 0.24, w: 2.4, bright: 1.7 * bright, flash: 0 });
}

/** Everything that goes up in the draw, in its order. */
function programme(show) {
  const s = (ms) => ms / 1000;
  // The spark from the last result.
  const [sx, sy] = show.spot(show.W / 2, show.H * 0.47, { x: 0, zoom: WAY[0][1], hor: WAY[0][2] });
  let b = block(0);
  b.add({ x: sx, y: sy, mode: 1, vx: 0, vy: 0.004, vz: s(SPARK[1] - SPARK[0]), t: s(SPARK[0]), life: s(SPARK[1] - SPARK[0]), trail: 0.5, glitter: 1, swirl: 0.16, w: 3, c: LIGHT.cream, bright: 1.6 });
  crackle(b, { x: 0, y: 0.02, t: s(SPARK[1]), r: 0.06, n: 26, over: 0.25, w: 1.4 });
  b.light({ t: s(SPARK[1]), x: 0, y: 0.03, c: LIGHT.cream, p: 0.3 });
  show.fire(b.done());
  show.fire(lamps(s(SPARK[1]), 0.3, s(GIANT - SPARK[1])));

  // Comets, from the middle out and back in, crossing.
  b = block(s(WAVE));
  const colours = [LIGHT.silver, LIGHT.mint, LIGHT.ice, LIGHT.rose];
  BOATS.forEach((x, i) => {
    const far = Math.abs(i - 6);
    fan(b, { x, t: far * 0.075, n: 5, spread: 0.7, h: 0.42 + 0.03 * far, c: colours[far % 4] });
    fan(b, { x, t: 0.98 - far * 0.06, n: 3, spread: 0.34, lean: x < 0 ? 0.5 : x > 0 ? -0.5 : 0, h: 0.62, gap: 0.02, c: LIGHT.silver });
  });
  show.fire(b.done());

  // On the water: half a ball, and the lake makes it whole.
  b = block(s(DOMES));
  [[0, 0.3, "mint"], [-0.46, 0.27, "ice"], [0.46, 0.27, "ice"], [-0.9, 0.25, "rose"], [0.9, 0.25, "rose"]].forEach(([x, r, c], i) => {
    const o = { x, y: 0.004, t: [0, 0.12, 0.12, 0.24, 0.24][i], half: true };
    shell(b, { ...o, r, n: 190, c: LIGHT[c], c2: LIGHT.silver, change: 0.75, life: 1.35, trail: 0.3, w: 1.7, fall: 0.03 });
    shell(b, { ...o, r: r * 0.5, n: 60, c: LIGHT.cream, life: 1, trail: 0.16, w: 1.6, flash: 0 });
  });
  show.fire(b.done());

  // The volleys: ever more of them, ever wider.
  const up = (b, x, y, t, o, lift = 0.5) => {
    climb(b, { x0: x * 0.86, x, y, t, rise: lift });
    shell(b, { x, y, t, ...o });
  };
  const ball = (c, c2, r = 0.36, more) => ({ r, n: 460, c: LIGHT[c], c2: LIGHT[c2], change: 0.62, life: 1.5, trail: 0.2, w: 1.8, ...more });
  b = block(s(VOLLEY));
  up(b, -0.52, 0.62, 0.22, ball("wine", "silver"));
  up(b, 0.52, 0.62, 0.22, ball("wine", "silver"));
  for (const x of [-0.52, 0.52]) shell(b, { x, y: 0.62, t: 0.22, r: 0.16, n: 90, c: LIGHT.silver, life: 1.2, trail: 0.12, w: 1.8, flash: 0 });
  up(b, 0, 0.76, 0.52, ball("emerald", "mint", 0.46, { n: 620 }));
  shell(b, { x: 0, y: 0.76, t: 0.52, r: 0.17, n: 100, c: LIGHT.cream, life: 1.2, trail: 0.12, w: 1.8, flash: 0 });
  show.fire(b.done());
  b = block(s(VOLLEY));
  for (const m of [-1, 1]) {
    climb(b, { x0: m * 0.85, x: m * 0.98, y: 0.7, t: 0.62 });
    thousand(b, { x: m * 0.98, y: 0.7, t: 0.62, r: 0.27, n: 30, each: 18, colours: [LIGHT.silver, LIGHT.ice, LIGHT.mint] });
    up(b, m * 0.36, 0.5, 0.95, ball("violet", "ice", 0.29, { n: 330 }));
    up(b, m * 0.74, 0.44, 1.12, ball("emerald", "silver", 0.3, { n: 330 }));
  }
  show.fire(b.done());
  b = block(s(VOLLEY));
  // Then a crown of silver palms over the whole width.
  [-1.08, -0.72, -0.36, 0, 0.36, 0.72, 1.08].forEach((x, i) => {
    const t = 1.34 + Math.abs(i - 3) * 0.045;
    up(b, x, 0.86 - 0.16 * Math.abs(x) ** 1.6, t, { r: 0.38, n: 96, c: LIGHT.silver, c2: LIGHT.champagne, change: 0.6, life: 1.45, trail: 0.55, glitter: 1, w: 2.6, fall: 0.22 }, 0.45);
  });
  BOATS.forEach((x, i) => fan(b, { x, t: 1.3 + (i % 2) * 0.1, n: 4, spread: 0.8, h: 0.4, c: i % 2 ? LIGHT.mint : LIGHT.silver, life: 0.8 }));
  crackle(b, { x: 0, y: 0.6, t: 1.6, r: 1, n: 360, over: 0.5, life: 0.4 });
  show.fire(b.done());

  // One comet, slowly, and the giant.
  const Y = HIGH,
    T = s(GIANT);
  b = block(0);
  climb(b, { x0: 0, x: 0, y: Y, t: T, rise: CLIMB, drag: SLOWS, w: 5, trail: 0.95, bright: 2.2 });
  for (let i = 0; i < 340; i++) {
    // It sheds sparks on its way.
    const q = rnd(0.05, 1);
    b.add({ x: rnd(-0.004, 0.004), y: climbed(q), t: s(HUSH) + CLIMB * q, vx: rnd(-0.08, 0.08), vy: rnd(-0.03, 0.06), fall: 0.12, life: rnd(0.5, 1.3), trail: 0.06, w: 1.5, c: i % 3 ? LIGHT.cream : LIGHT.silver });
  }
  // Small flowers open beside it all the way, and stay behind.
  for (let i = 0; i < 9; i++) {
    const q = 0.3 + i * 0.075,
      side = i % 2 ? 1 : -1,
      at = { x: side * 0.1, y: climbed(q) + 0.02, t: s(HUSH) + CLIMB * q + 0.2 };
    b.add({ x: 0, y: climbed(q), mode: 1, vx: at.x, vy: at.y, vz: 0.2, t: s(HUSH) + CLIMB * q, life: 0.2, trail: 0.12, w: 1.6, c: LIGHT.cream });
    shell(b, { ...at, r: 0.11, n: 44, c: [LIGHT.silver, LIGHT.mint, LIGHT.ice][i % 3], c2: LIGHT.silver, change: 0.5, life: 0.95, trail: 0.16, w: 2, drag: 3, flash: 0.35 });
  }
  show.fire(b.done());
  b = block(0);
  giant(b, { x: 0, y: Y, t: T, r: WIDE });
  show.fire(b.done());
  b = block(0);
  // Where the willows end, small flowers open, then it all glitters.
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU,
      q = rnd(0.78, 1.04);
    shell(b, { x: Math.cos(a) * WIDE * 0.96 * q, y: Y + Math.sin(a) * WIDE * 0.85 * q - 0.06, t: T + 0.95 + rnd(0, 0.5), r: rnd(0.09, 0.15), n: 24, c: [LIGHT.silver, LIGHT.mint, LIGHT.rose, LIGHT.ice][i % 4], life: 0.9, trail: 0.14, w: 1.9, drag: 3.2, flash: i % 4 ? 0 : 0.5 });
  }
  fountains(b, { at: BOATS.map((x) => x * 1.35), t: s(GATHER[0]) + 0.3, last: 4.6, each: 15, h: 0.15, w: 2.4 });
  crackle(b, { x: 0, y: Y - 0.05, t: s(FIGURES[0]), r: 1.7, n: 420, over: 3.2, w: 1.7, life: 0.8, bright: 0.9 });
  crackle(b, { x: 0, y: Y - 0.1, t: T + 1.2, r: WIDE, n: 900, over: 1.9, w: 2.2, life: 0.6 });
  show.fire(b.done());
}

/* ---------- the figures ---------- */

/**
 * The number as it burns: a picture to lie exactly over the page's own figures, its origin in
 * the middle of the number's box, and the spots its sparks sit on.
 */
export function fireFigures(num, k) {
  const em = parseFloat(getComputedStyle(num).fontSize),
    flat = paintFigures(num, k, "#fff", false),
    m = em * 0.3,
    w = flat.w + m * 2,
    h = flat.h + m * 2,
    lay = (g) => g.drawImage(flat.cv, -flat.ox, -flat.oy, flat.w, flat.h);
  const d = flat.cv.getContext("2d").getImageData(0, 0, flat.cv.width, flat.cv.height),
    q = flat.cv.width / flat.w,
    solid = (x, y) => {
      const X = Math.round(x * q),
        Y = Math.round(y * q);
      return X >= 0 && Y >= 0 && X < d.width && Y < d.height && d.data[(Y * d.width + X) * 4 + 3] > 120;
    },
    spots = [],
    rim = [],
    step = em * 0.021;
  for (let y = 0; y < flat.h; y += step)
    for (let x = 0; x < flat.w; x += step) {
      const X = x + rnd(-0.4, 0.4) * step,
        Y = y + rnd(-0.4, 0.4) * step;
      if (!solid(X, Y)) continue;
      const at = [X - flat.ox, Y - flat.oy];
      spots.push(at);
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !solid(X + a * step * 1.3, Y + b * step * 1.3))) rim.push(at);
    }
  const face = pic(w, h, w / 2, h / 2, k, (g) => {
    lay(g);
    g.globalCompositeOperation = "source-in";
    const c = g.createLinearGradient(0, -em * 0.36, 0, em * 0.36);
    c.addColorStop(0, "#ffffff");
    c.addColorStop(0.5, "#f6f7f2");
    c.addColorStop(1, "#cfe6e2");
    g.fillStyle = c;
    g.fillRect(-w / 2, -h / 2, w, h);
    g.globalCompositeOperation = "source-atop";
    // Packed with sparks, bright and dim.
    for (const [x, y] of spots) {
      const v = Math.random();
      g.fillStyle = v < 0.45 ? `rgba(120,176,170,${rnd(0.15, 0.5)})` : `rgba(255,255,255,${rnd(0.5, 1)})`;
      g.beginPath();
      g.arc(x, y, em * rnd(0.004, 0.0115), 0, TAU);
      g.fill();
    }
  });
  const all = pic(w, h, w / 2, h / 2, k, (g) => {
    for (const [c, r] of [["rgba(120,235,214,.55)", 0.2], ["rgba(226,255,248,.8)", 0.07]]) {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = em * r * k;
      lay(g);
      g.restore();
    }
    g.drawImage(face.cv, -w / 2, -h / 2, w, h);
    // Sparks along the edge.
    g.fillStyle = "#ffffff";
    for (const [x, y] of rim) {
      const a = rnd(0, TAU),
        r = em * rnd(0, 0.018);
      g.globalAlpha = rnd(0.4, 1);
      g.beginPath();
      g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, em * rnd(0.003, 0.009), 0, TAU);
      g.fill();
    }
  });
  const glint = pic(em * 0.3, em * 0.3, em * 0.15, em * 0.15, k, (g) => {
    const c = g.createRadialGradient(0, 0, 0, 0, 0, em * 0.05);
    c.addColorStop(0, "rgba(255,255,255,1)");
    c.addColorStop(1, "rgba(190,255,240,0)");
    g.fillStyle = c;
    g.fillRect(-em * 0.15, -em * 0.15, em * 0.3, em * 0.3);
    g.fillStyle = "#fff";
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU,
        r = i % 2 ? em * 0.009 : em * 0.13;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.fill();
  });
  const shine = Array.from({ length: 22 }, (_, i) => ({ at: rim[Math.floor(rnd(0, rim.length))] ?? [0, 0], ph: i / 22 }));
  return {
    em,
    spots,
    rim,
    /** With its glints, at 0, 0. */
    draw(g, t, o = 1) {
      putAt(g, all, 0, 0, { o });
      g.save();
      g.globalCompositeOperation = "lighter";
      for (const s of shine) {
        const q = (t / 900 + s.ph) % 1;
        if (q < s.last) s.at = rim[Math.floor(rnd(0, rim.length))] ?? s.at;
        s.last = q;
        putAt(g, glint, s.at[0], s.at[1], { a: q * 0.9, sx: Math.sin(Math.PI * q) * (0.45 + 0.7 * (s.ph * 7 % 1)), o: o * Math.sin(Math.PI * q) });
      }
      g.restore();
    },
  };
}
/** How the bare number of the page looks under and after that picture. */
export const FIRE_INK =
  "color:#f6fbf6;text-shadow:0 0 .06em #e2fff8cc,0 0 .18em #78ebd68c";

/** Pixels of the sky to one of the page: thin sparks need all a fine screen has, up to 2560 across. */
export const skyScale = (W) => Math.min(devicePixelRatio || 1, Math.max(1, 2560 / W));

/**
 * Fewer pixels for a computer that cannot keep up, a little at a time: size(q) sets them, and
 * the answer is told how long each frame took. A single hitch does not count, and where fewer
 * pixels did not help (the computer is busy with something else) the picture gets them back.
 */
function easeOff(size) {
  const steps = [1, 0.82, 0.68];
  let at = 0,
    before = 0,
    took = [],
    skip = 0,
    done = false;
  return (dt) => {
    // The frame in which the size changes is slow by itself.
    if (done || skip-- > 0) return;
    took.push(dt);
    if (took.length < 24) return;
    const mid = took.sort((a, b) => a - b)[12];
    took = [];
    skip = 3;
    if (at && mid > before * 0.9) {
      size(steps[at - 1]);
      done = true;
    } else if (mid > 25 && at < steps.length - 1) {
      before = mid;
      size(steps[++at]);
    } else done = true;
  };
}

export async function scene(c) {
  const { W, H, D, text } = c;
  const font = "800 90px Manrope";
  if (!document.fonts.check(font, text))
    await Promise.race([document.fonts.load(font, text), c.wait(250)]);
  const { root, k, still } = layer(c),
    fine = skyScale(W),
    pace = D / GRAND_FIRE_MS,
    show = newShow(W, H, fine),
    F = Math.min((W * 0.56) / (text.length * 0.66 + 0.72), H * 0.4, 260), // no larger than on the card
    NX = W * 0.5,
    NY = H * 0.43;
  show.cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;opacity:0`;
  root.append(show.cv);
  const num = number(c, root, NX, NY, F, `padding:0;line-height:1.1;letter-spacing:0;${FIRE_INK};opacity:0`),
    front = still(), // the number is in it: it keeps its sharpness on any computer
    dust = frostDust(H),
    flare = paintGlow(F * 0.75, "214,255,246", 1),
    rv = (num.rv = { go: false });
  c.final(num);
  show.root = root;
  programme(show);

  /** Sparks leave the giant for the figures. */
  let figures, columns;
  /** Where every figure stands in the picture of all of them, and when it lights up. */
  const split = () => {
    const nb = num.getBoundingClientRect(),
      q = document.createRange(),
      mids = [...text].map((_, i) => {
        q.setStart(num.firstChild, i);
        q.setEnd(num.firstChild, i + 1);
        const b = q.getBoundingClientRect();
        return (((b.left + b.right) / 2 - (nb.left + nb.right) / 2) * num.offsetWidth) / nb.width;
      });
    return mids.map((x, i) => ({
      x,
      l: i ? (mids[i - 1] + x) / 2 : -W / 2,
      r: i < mids.length - 1 ? (x + mids[i + 1]) / 2 : W / 2,
      at: lerp(...FIGURES, mids.length > 1 ? i / (mids.length - 1) : 0.4),
      lit: false,
    }));
  };
  const gather = () => {
    figures = fireFigures(num, k);
    columns = split();
    const at = GATHER[0] / 1000,
      b = block(at),
      end = { x: 0, ...camera(GATHER[1] + 300) },
      list = figures.spots,
      n = Math.min(2300, list.length);
    for (let i = 0; i < n; i++) {
      const [x, y] = list[Math.floor((i / n) * list.length)],
        [X, Y] = show.spot(NX + x, NY + y, end),
        a = rnd(0, TAU),
        r = rnd(0.25, 1) * WIDE,
        // From the left to the right, figure by figure.
        t = 0.45 * (x / figures.em / (text.length * 0.62) + 0.5) + rnd(0, 0.16),
        go = rnd(0.55, 0.75);
      b.add({ x: Math.cos(a) * r, y: HIGH - 0.06 + Math.sin(a) * r * 0.8, mode: 1, vx: X, vy: Y, vz: go, t, life: 1.6 + rnd(0, 0.5), trail: 0.1, swirl: rnd(0.1, 0.4), w: 1.7, c: [LIGHT.silver, LIGHT.mint, LIGHT.silver, LIGHT.cream][i % 4], bright: 0.75 });
    }
    b.light({ t: 0.9, x: 0, y: 1, c: LIGHT.silver, p: 0.5, slow: 0.3 });
    show.fire(b.done());
  };
  /** The figures light up one after the other, each softly at its sides. */
  let veil;
  const light = (g, t) => {
    const on = columns.map((d) => span(t, d.at, d.at + 220));
    if (!on.some(Boolean)) return;
    const w = num.offsetWidth + F,
      h = F * 2;
    veil ??= sheet(w, h, k);
    const v = veil.g;
    v.clearRect(0, 0, w, h);
    v.save();
    v.translate(w / 2, h / 2);
    figures.draw(v, t);
    const mask = v.createLinearGradient(-w / 2, 0, w / 2, 0),
      soft = 0.07 * F;
    columns.forEach((d, i) => {
      const c = `rgba(0,0,0,${smooth(on[i])})`,
        at = (x) => clamp((x + w / 2) / w, 0, 1);
      mask.addColorStop(i ? at(d.l + soft) : 0, c);
      mask.addColorStop(i < columns.length - 1 ? at(d.r - soft) : 1, c);
    });
    v.globalCompositeOperation = "destination-in";
    v.fillStyle = mask;
    v.fillRect(-w / 2, -h / 2, w, h);
    v.restore();
    g.drawImage(veil.cv, NX - w / 2, NY - h / 2, w, h);
    // It flares up as the last sparks reach it.
    columns.forEach((d, i) => {
      if (on[i] && !d.lit) {
        d.lit = true;
        for (let n = 0; n < 46; n++)
          dust.add(NX + d.x + rnd(-0.2, 0.2) * F, NY + rnd(-0.34, 0.34) * F, { v: 0.4, s: 1.5, c: pick(["#ffffff", "#c9fff2"]) });
      }
      if (on[i] < 1)
        putAt(g, flare, NX + d.x, NY, { sx: 0.7 + on[i] * 0.5, o: Math.sin(Math.PI * on[i]) * 0.75 });
    });
  };
  let gone = 0;
  const ease = easeOff((q) => show.sky.size(W * fine * q, H * fine * q));
  const last = root.closest(".draw-display")?.querySelectorAll(".last-round > *") ?? [];

  await play(
    c,
    (real, dt) => {
      const t = real / pace;
      if (rv.go) gone += dt;
      show.cv.style.opacity = smooth(span(t, 60, 900));
      for (const e of last) e.style.opacity = 1 - smooth(span(t, 120, 900));
      if (!figures && t > GATHER[0] - 60) gather();
      if (t > 1100) ease(dt);
      const shake = t > GIANT ? Math.exp(-(t - GIANT) / 260) : 0,
        cam = camera(t);
      show.draw(t / 1000, {
        x: Math.sin(t / 17) * 0.006 * shake,
        zoom: cam.zoom,
        hor: cam.hor + Math.cos(t / 14) * 0.008 * shake,
        bank: smooth(span(t, GIANT + 250, GIANT + 1500)),
        quiet: lerp(0.4 * smooth(span(t, GATHER[0], GATHER[1])), QUIET, smooth(span(gone, 0, 600))),
        quietAt: [0.5, 0.43],
      });
      const g = front.g;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, W + 4, H + 4);
      if (figures && !rv.go) {
        // The figures come out of the sparks from left to right.
        num.style.opacity = t > FIGURES[1] + 220 ? 1 : 0;
        if (t > FIGURES[1] + 220) {
          g.save();
          g.translate(NX, NY);
          figures.draw(g, t);
          g.restore();
        } else
          light(g, t);
        if (t > FIGURES[1] && Math.random() < dt / 40) {
          const [x, y] = figures.rim[Math.floor(rnd(0, figures.rim.length))] ?? [0, 0];
          dust.add(NX + x, NY + y, { v: 0.05, s: 1, life: 900 });
        }
      }
      dust.step(g, dt, 0.16);
      const blink = t > GIANT ? 0.9 * (1 - span(t, GIANT, GIANT + 260)) ** 2 : 0;
      if (blink > 0.01) {
        g.fillStyle = `rgba(236,255,250,${blink})`;
        g.fillRect(0, 0, W, H);
      }
    },
    // Until the celebration takes over.
    6000,
  );
}
