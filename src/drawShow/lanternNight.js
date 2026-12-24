// The sky-lantern scene of the group draw (groupEngine.js): dusk on a lake among flowers, with
// a lit town on its hill and a summer house (lanternShore.js). A girl in a boat (lanternGirl.js)
// lets a paper lantern go, no more than a glimpse of her; the camera swings up after it and
// rises through a sky full of lights, which is most of the scene. The other numbers are up there
// already. Light climbs through every paper at the same moment and brings out its number
// (lanternNumber.js). Everything is drawn here, in flat shapes.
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
import { footAt, HELD_X, MID, paintGirl, WATER } from "./lanternGirl.js";
import { blossom, leaf as leafAt, lerp, vine } from "./lanternKit.js";
import { writeNumber } from "./lanternNumber.js";
import {
  paintLake,
  paintLily,
  paintNear,
  paintShore,
  paintSky,
  paintWisteria,
} from "./lanternShore.js";

/** The size of a number on a lantern of width w, for digits n. */
export const lanternInk = (w, n) => Math.min(0.42, 0.74 / (n * 0.62)) * w;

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

// A paper balloon, narrower at the foot, where it is open and the flame burns. Everything
// about it is in widths of its paper, from the middle: it reaches from -TOP to FOOT.
const TOP = 0.61,
  FOOT = 0.6,
  HOOP = 0.315,
  LIFT = 0.055;

function paperPath(g, w) {
  const p = (x, y) => [x * w, y * w];
  g.beginPath();
  g.moveTo(...p(0, -TOP));
  for (const s of [1, -1]) {
    const c = (...a) => g.bezierCurveTo(...a.map((v, i) => (i % 2 ? v : v * s) * w));
    if (s > 0) {
      c(0.2, -TOP, 0.33, -0.585, 0.415, -0.49);
      c(0.485, -0.4, 0.5, -0.27, 0.497, -0.14);
      c(0.48, 0.12, 0.39, 0.38, HOOP, FOOT);
      g.ellipse(0, FOOT * w, HOOP * w, LIFT * w, 0, 0, Math.PI);
    } else {
      c(0.39, 0.38, 0.48, 0.12, 0.497, -0.14);
      c(0.5, -0.27, 0.485, -0.4, 0.415, -0.49);
      c(0.33, -0.585, 0.2, -TOP, 0, -TOP);
    }
  }
  g.closePath();
}

// Paper colours, from the top to the foot, and the shade at the sides. The first is the one
// that carries numbers, whoever wins; the rest fill the sky.
export const PAPERS = [
  [["#e08380", "#ee9d82", "#f7ba88", "#fdd89c", "#fff0c4"], "#9c4358"],
  [["#cc6f80", "#e08a7c", "#f1a97c", "#fac98e", "#ffe7b4"], "#7d3352"],
  [["#e59a8c", "#f0b08c", "#f8c894", "#fde0a8", "#fff3cc"], "#a0525a"],
];

// A branch in blossom across the foot of the paper, clear of the number above it.
function branch(g, w) {
  g.save();
  g.scale(w / 200, w / 200);
  g.lineCap = "round";
  vine(g, [[-62, 104], [-48, 78], [-14, 70], [22, 62], [58, 40], [80, 22]], "#a8603c", 2.6, 0, 99);
  vine(g, [[-52, 84], [-66, 62], [-74, 38]], "#a8603c", 2, 0, 99);
  g.fillStyle = "#8f7f42";
  for (const [x, y, a] of [[-76, 36, -1.7], [-68, 56, -2.8], [-60, 72, 0.2], [-34, 74, 0.9], [4, 66, -1.2], [34, 58, 0.9], [66, 34, -2.1], [80, 22, -0.9], [74, 28, 0.6]]) leafAt(g, x, y, 15, a);
  const tones = ["#e97886", "#cd5468", "#ffe3a4"];
  blossom(g, -46, 82, 14, 0.2, tones);
  blossom(g, -26, 92, 11, 0.9, tones);
  blossom(g, 20, 64, 15, 0.5, tones);
  blossom(g, 48, 52, 12, 0.1, tones);
  g.restore();
}

function paintLantern(w, k, paper = PAPERS[0]) {
  const [tones, shade] = paper,
    pad = w * 0.06,
    s = sheet(w + pad * 2, w * (TOP + FOOT + LIFT) + pad * 2, k),
    { g } = s;
  s.ox = w / 2 + pad;
  s.oy = TOP * w + pad;
  g.translate(s.ox, s.oy);
  g.lineJoin = g.lineCap = "round";
  g.save();
  paperPath(g, w);
  g.clip();
  g.fillStyle = grad(
    g,
    0,
    -TOP * w,
    0,
    FOOT * w,
    [0.02, 0.24, 0.5, 0.76, 0.96].map((o, i) => [o, tones[i]]),
  );
  g.fillRect(-w, -w, w * 2, w * 2);
  // Three panels of paper: the outer two turn away from us.
  const seam = (q) => {
    g.moveTo(0, -TOP * w);
    g.bezierCurveTo(q * 0.2 * w, -0.6 * w, q * 0.32 * w, -0.45 * w, q * 0.325 * w, -0.2 * w);
    g.bezierCurveTo(q * 0.32 * w, 0.1 * w, q * 0.26 * w, 0.4 * w, q * 0.21 * w, (FOOT + 0.02) * w);
  };
  for (const q of [-1, 1]) {
    g.beginPath();
    seam(q);
    g.lineTo(q * w, FOOT * w);
    g.lineTo(q * w, -TOP * w);
    g.closePath();
    g.fillStyle = rgba(shade, 0.2);
    g.fill();
    g.beginPath();
    seam(q);
    g.strokeStyle = rgba(shade, 0.3);
    g.lineWidth = w * 0.007;
    g.stroke();
  }
  // The light of the flame, as a pool in the paper.
  g.fillStyle = "rgba(255,250,222,.34)";
  g.beginPath();
  g.ellipse(0, FOOT * w, w * 0.25, w * 0.34, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(0, FOOT * w, w * 0.16, w * 0.2, 0, 0, TAU);
  g.fill();
  g.restore();
  g.save();
  paperPath(g, w);
  g.clip();
  branch(g, w);
  g.restore();
  // The open foot, its far side lit, and the hoop round it.
  g.beginPath();
  g.ellipse(0, FOOT * w, HOOP * w, LIFT * w, 0, 0, TAU);
  g.fillStyle = tones[2];
  g.fill();
  g.strokeStyle = "#8a4a34";
  g.lineWidth = w * 0.014;
  g.stroke();
  return s;
}

// The burner and its flame, r half its width: a leaf of fire in a small dark dish.
export function paintFlame(r, k) {
  const s = sheet(r * 6, r * 5.4, k),
    { g } = s;
  s.ox = r * 3;
  s.oy = r * 3.4;
  g.translate(s.ox, s.oy);
  glowAt(g, 0, -r * 0.8, r * 2.5, "255,236,170", 0.7);
  g.fillStyle = "#7a3d2e";
  g.beginPath();
  g.ellipse(0, r * 0.12, r * 0.8, r * 0.26, 0, 0, TAU);
  g.fill();
  for (const [q, c] of [
    [1, "#ffce72"],
    [0.68, "#fff6d6"],
  ]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, -r * 2.3 * q);
    g.bezierCurveTo(r * 0.25 * q, -r * 1.5 * q, r * 0.85 * q, -r * 1.05 * q, r * 0.7 * q, -r * 0.4 * q);
    g.bezierCurveTo(r * 0.55 * q, r * 0.18, -r * 0.55 * q, r * 0.18, -r * 0.7 * q, -r * 0.4 * q);
    g.bezierCurveTo(-r * 0.85 * q, -r * 1.05 * q, -r * 0.2 * q, -r * 1.4 * q, 0, -r * 2.3 * q);
    g.fill();
  }
  return s;
}

// A lantern far away, painted together with its light.
export function paintFar(w, k, paper) {
  const r = w * 1.7,
    s = sheet(r * 2, r * 2, k),
    { g } = s;
  s.ox = s.oy = r;
  glowAt(g, r, r + w * 0.15, r - w * 0.15, "255,158,100", 0.42);
  put(g, paintLantern(w, k, paper), r, r);
  put(g, paintFlame(w * 0.075, k), r, r + FOOT * w);
  return s;
}

/* ---------- the scene ---------- */

/**
 * lanterns: one for each number, { x, y, w, card }: the middle of its paper and its width at
 * the end, and card(el), which puts the number into el and returns it. own: the one the girl
 * lets go of. The rest float up there from the start. The times, in ms: lift [from,
 * until] when she raises it, go when it leaves her hands, pull [from, until] when the camera
 * draws back from her, arrive when it has reached its
 * place, look [from, until] when the camera looks up after it, and show [from, until] when the
 * light climbs through every paper and brings out its number. Call step(t, dt) every frame.
 */
export function lanternNight({ root, W, H, D, lanterns, lift, go, pull, arrive, look, show }) {
  const { k, live } = stage(root, W, H);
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

  /* the sky, down to the horizon, which sinks as the camera draws back and then looks up */
  const u = H / 941,
    SHORE = [H * 0.43, H * 0.56, H * 1.1, H * 1.24],
    // How far the boat sinks as the camera looks up.
    NEAR = H * 1.05,
    HIGH = SHORE[3] + 2,
    sky = slab(SHORE[0] - HIGH, HIGH);
  paintSky(sky.g, W, HIGH, u);

  /* lanterns far off: many of them wait above the stage until the camera looks up */
  const back = live(),
    sizes = [0.024, 0.044, 0.078].map((s) => ({
      w: H * s,
      sprs: PAPERS.map((c) => paintFar(H * s, k, c)),
    })),
    far = Array.from(
      { length: Math.round(clamp((W / H) * 190, 180, 340)) },
      () => {
        // Near ones are few; they are larger, quicker and move more as the camera turns.
        const n = Math.random() ** 2.5,
          w = H * (0.01 + 0.058 * n),
          s = sizes.find((q) => q.w >= w) ?? sizes[2];
        return {
          w,
          spr: pick(s.sprs),
          q: w / s.w,
          x: rnd(-0.03, 1.03) * W,
          y: rnd(-0.55 - 1.15 * n, 0.44) * H,
          // How far the camera leaves it below, looking up and rising.
          drop: H * (0.5 + 1.15 * n),
          v: H * (0.014 + 0.07 * n) * rnd(0.8, 1.2),
          a: 0.62 + 0.36 * n,
          ph: rnd(0, TAU),
        };
      },
    ).sort((a, b) => a.w - b.w);

  // A few great ones, out of focus, that the camera passes close by on its way up. All of them
  // are gone before the numbers come out.
  const passing = [
    [0.05, 0.3, 0, 0.52],
    [0.93, 0.36, 0.1, 0.62],
    [0.24, 0.2, 0.3, 0.74],
    [0.8, 0.24, 0.42, 0.9],
    [0.02, 0.27, 0.52, 1],
  ].map(([x, w, from, until]) => {
    const sharp = paintFar(H * w, k * 0.5, pick(PAPERS)),
      spr = sheet(sharp.w, sharp.h, k * 0.5);
    spr.g.filter = `blur(${H * 0.007 * k * 0.5}px)`;
    spr.g.drawImage(sharp.cv, 0, 0, sharp.w, sharp.h);
    return { x: (x + rnd(-0.02, 0.02)) * W, spr, from, until, ph: rnd(0, TAU) };
  });

  /* the far shore, and the lake from there down */
  const LAND = 460 * u,
    land = slab(SHORE[0] - LAND, LAND + 4);
  land.g.translate(0, LAND);
  const lights = paintShore(land.g, W, u),
    DEEP = H - SHORE[0] + 2,
    lake = slab(SHORE[0], DEEP);
  paintLake(lake.g, W, DEEP, u, lights);

  // Blossom over the top left corner. The lanterns with the numbers pass in front of it.
  const corner = (s, css) => {
    s.cv.style.cssText = `position:absolute;${css};width:${s.w}px;height:${s.h}px;will-change:transform`;
    root.append(s.cv);
    return s;
  };
  const bough = corner(paintWisteria(u, k), "left:0;top:0;transform-origin:0 0");

  /* the lanterns and the boat, then the numbers */
  const over = live(),
    { g } = over,
    { add, step: fly } = flying(g, H),
    inks = document.createElement("div");
  inks.className = "ln-inks";
  // Flowers close to us, at the lower corners until the camera looks up.
  const near = [-1, 1].map((q) =>
    corner(paintNear(u, k, q), `${q < 0 ? "left" : "right"}:0;bottom:${-20 * u}px`),
  );
  root.append(inks);

  const first = lanterns.findIndex((o) => o.own),
    // One of her units while the camera is close, and where her boat lies.
    UNIT = u * Math.min(1, W / u / 1540),
    // How much smaller she is once the camera has drawn back.
    AWAY = 0.62,
    LINE = WATER * u,
    boatX = W * 0.495,
    heldX = boatX + (HELD_X - MID) * UNIT,
    HELD = 196 * UNIT,
    // The middle of the lantern while its foot rests on her hands.
    heldY = (q) => LINE + (footAt(q) - WATER) * UNIT - (FOOT + LIFT * 0.4) * HELD,
    girl = paintGirl(UNIT, k),
    // Water lilies round the boat: [x, y in her units, picture].
    lilies = [
      [20, 640, 40],
      [1590, 700, 42],
      [1480, 822, 54],
      [214, 800, 40],
      [566, 914, 56],
    ].map(([x, y, r]) => [x, y, paintLily(r * UNIT, k)]),
    bodies = new Map();
  const heroes = lanterns.map((o, i) => {
    const w = o.w,
      key = Math.round(w);
    if (!bodies.has(key))
      bodies.set(key, {
        lit: paintLantern(w, k),
        flame: paintFlame(w * 0.055, k),
        halo: paintGlow(w * 1.5, "255,158,96", 0.5),
        band: paintGlow(w * 0.6, "255,246,206", 0.5),
      });
    const box = document.createElement("div");
    box.className = "ln-ink";
    inks.append(box);
    const held = i === first,
      card = o.card(box);
    return {
      ...o,
      ...bodies.get(key),
      box,
      // What we see of the number. The card under it, unseen, says where it stands when it
      // flies to its result card.
      hand: writeNumber(box, card.textContent, parseFloat(card.style.fontSize), k),
      held,
      // Where it is at first: in her hands, or up in the sky, out of sight until the camera
      // looks up.
      hx: held ? heldX : o.x + (o.x - W / 2) * 0.12,
      hy: held ? heldY(1) : o.y * 0.3 - H * 0.42,
      s0: held ? HELD / w : rnd(0.24, 0.34),
      // How fast it goes when they all float off.
      leave: held ? 1.3 : rnd(1.15, 1.6),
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

  // One that is up there already: it drifts, still climbing a little, until the end.
  function floating(o, t, cam) {
    const rest = 1 - easeInOut(clamp((t - D * 0.55) / (D * 0.43), 0, 1));
    return {
      q: 1,
      x: o.hx + (o.x - o.hx) * cam + Math.sin(t / 900 + o.ph) * o.w * 0.09 * rest,
      y:
        o.hy +
        (o.y - o.hy) * cam +
        H * 0.05 * rest +
        Math.sin(t / 700 + o.ph * 2) * H * 0.008 * rest,
      s: o.s0 + (1 - o.s0) * cam,
      lean: Math.sin(t / 820 + o.ph) * 0.05 * rest,
      heat: 1,
    };
  }

  // The one she lets go of.
  const raised = (t) =>
    easeInOut(clamp((t - lift[0]) / (lift[1] - lift[0]), 0, 1));
  function rising(o, t) {
    const q = clamp((t - go) / (arrive - go), 0, 1),
      // It leaves her hands at once and grows small as the camera draws back; then it comes
      // towards us, to its place.
      off = easeOut(clamp(q / 0.3, 0, 1)),
      near = easeInOut(clamp((q - 0.2) / 0.8, 0, 1)),
      rest = clamp((D - t) / (D * 0.08), 0, 1),
      sway = Math.sin((t - go) / 520) * Math.min(1, q * 5) * (1 - q * 0.8),
      hover = q < 1 ? 0 : Math.sin((t - arrive) / 480) * H * 0.006 * rest;
    return {
      q,
      x: lerp(lerp(heldX, W * 0.52, off), o.x, near) + sway * o.w * 0.06,
      y: lerp(lerp(heldY(raised(t)), H * 0.24, off), o.y, near) + hover,
      s: lerp(o.s0 * (1 - 0.48 * off), 1, near),
      lean:
        (Math.sin((t - go) / 520 + 0.7) * 0.06 * (1 - q) * Math.min(1, q * 6) +
          Math.sin((t - go) / 640) * 0.01 * Math.min(1, q * 6)) *
        rest,
      // The paper fills with light as the flame takes hold.
      heat: clamp(0.7 + (0.3 * t) / lift[1], 0, 1),
    };
  }

  // A stroke of light on the water, broken up by the ripples.
  const wave = (x, y, w, h, a, t, ph) => {
    g.globalAlpha = a;
    g.beginPath();
    g.ellipse(x + Math.sin(t / 240 + ph) * w * 0.12, y, w / 2, h / 2, 0, 0, TAU);
    g.fill();
  };

  // How far they have floated off, once their numbers have left them.
  let away = 0;
  function step(t, dt) {
    const s = dt / 1000,
      cam = easeInOut(clamp((t - look[0]) / (look[1] - look[0]), 0, 1)),
      slide = (l, y) => (l.cv.style.transform = `translateY(${y}px)`);
    // From the moment the camera looks up it keeps rising, until the lantern is in its place.
    const soar = clamp((t - look[0]) / (arrive - look[0]), 0, 1),
      rise = soar * soar * (3 - 2 * soar);
    const back0 = easeInOut(clamp((t - pull[0]) / (pull[1] - pull[0]), 0, 1)),
      shore = lerp(lerp(SHORE[0], SHORE[1], back0), SHORE[2], cam) + (SHORE[3] - SHORE[2]) * rise * cam,
      sunk = shore - SHORE[0];
    slide(sky, sunk);
    slide(land, sunk);
    slide(lake, sunk);
    bough.cv.style.transform = `translateY(${-30 * u * cam}px) rotate(${Math.sin(t / 1100) * 0.006}rad)`;
    near.forEach(
      (s, i) =>
        (s.cv.style.transform = `translate(${(i ? 1 : -1) * 26 * u * back0}px,${cam * 400 * u}px) rotate(${Math.sin(t / 900 + i * 2) * 0.008}rad)`),
    );

    /* far lanterns */
    back.begin(t, dt);
    const b = back.g;
    for (const o of far) {
      const y = (o.sy =
        o.y - (o.v * t) / 1000 + rise * o.drop - away * (H * 0.16 + o.w * 5));
      o.sx = o.x + Math.sin(t / 1300 + o.ph) * o.w * 0.5;
      if (y < -H * 0.1 || y > H * 1.1) continue;
      const w = o.q * o.spr.w;
      b.globalAlpha = o.a * (0.92 + 0.08 * Math.sin(t / 160 + o.ph));
      b.drawImage(o.spr.cv, o.sx - w / 2, y - w / 2, w, w);
    }
    b.globalAlpha = 1;

    over.begin(t, dt);
    const now = heroes.map((o) => {
      const p = (o.held ? rising : floating)(o, t, rise),
        flick =
          1 +
          0.05 * Math.sin(t / 47 + o.ph) * Math.sin(t / 83) +
          0.03 * Math.sin(t / 29 + o.ph),
        // The light climbs through the paper and brings out the number.
        climb = clamp((t - show[0]) / (show[1] - show[0]), 0, 1),
        flare = Math.sin(Math.PI * climb);
      if (!o.done && climb >= 0.8) {
        o.done = true;
        for (let i = 0; i < 9; i++) {
          const a = rnd(0, TAU);
          add({
            k: "glint",
            x: o.x + Math.cos(a) * o.w * rnd(0.56, 0.78),
            y: o.y + Math.sin(a) * o.w * rnd(0.68, 0.88),
            s: o.w * rnd(0.025, 0.055),
            a: rnd(0, 1),
            c: pick(["#fffdf4", "#fff1cf"]),
            life: rnd(260, 520),
          });
        }
      }
      p.y -= away * H * o.leave;
      return { o, p, flick, climb, flare };
    });
    // Theirs is the nearest, in front of the others.
    const drawn = [...now].sort((a, b) => a.o.held - b.o.held);

    /* every light again in the water */
    if (shore < H) {
      g.fillStyle = "#ffc68a";
      for (const o of far) {
        if (o.w < H * 0.014 || o.sy > shore || o.sy < -H * 0.1) continue;
        const y = shore + (shore - o.sy) * 0.5 + o.w * 0.3;
        for (let i = 0; i < 3; i++)
          wave(o.sx, y + i * o.w * 0.4, o.w * (0.9 - i * 0.2), H * 0.0035, o.a * (0.5 - i * 0.13), t, o.ph + i * 1.9);
      }
      const { o, p, flick } = now[first];
      for (let i = 0; i < 12; i++) {
        const y = shore + H * (0.02 + 0.034 * i);
        if (y > H) break;
        wave(
          p.x,
          y,
          H * (0.05 + 0.012 * i) * (0.8 + 0.2 * Math.sin(t / 190 + i * 2.3)),
          H * (0.004 + 0.0006 * i),
          0.6 * p.heat * flick * (i % 2 ? 0.6 : 1),
          t,
          o.ph + i * 1.7,
        );
      }
      g.globalAlpha = 1;
    }

    /* the girl in her boat, rocking a little, among the lilies */
    const line = LINE + cam * NEAR;
    const z = lerp(1, AWAY, back0);
    if (line - 760 * UNIT * z < H) {
      const { p } = now[first],
        half = 640 * UNIT * z,
        lily = ([x, y, s], i) => {
          g.save();
          g.translate(
            boatX + (x - MID) * UNIT * z,
            line + (y - WATER) * UNIT * z + Math.sin(t / 800 + i * 2) * H * 0.0015,
          );
          g.scale(z, z);
          put(g, s, 0, 0);
          g.restore();
        };
      lilies.slice(0, 4).forEach(lily);
      g.fillStyle = "rgba(24,17,62,.55)";
      g.beginPath();
      g.ellipse(boatX - 20 * UNIT * z, line + H * 0.008 * z, half, H * 0.032 * z, 0, 0, TAU);
      g.fill();
      g.save();
      g.beginPath();
      g.moveTo(-9, -H);
      for (let i = 0; i <= 40; i++)
        g.lineTo((i / 40) * W, line + H * 0.008 * z + Math.sin(t / 330 + i * 1.1) * H * 0.002);
      g.lineTo(W + 9, -H);
      g.clip();
      g.translate(boatX, line + Math.sin(t / 700) * H * 0.002);
      g.rotate(Math.sin(t / 620) * 0.004);
      g.scale(z, z);
      girl(
        g,
        {
          lift: raised(t),
          free: easeInOut(clamp((t - go - 60) / 700, 0, 1)),
          light: p.heat * (0.15 + 0.85 * Math.exp(-p.q * 5)),
        },
        t,
      );
      g.restore();
      for (let i = 0; i < 13; i++) {
        const q = (i - 6) / 6;
        g.fillStyle = i % 3 ? "#ffc68a" : "#c79ad4";
        wave(
          boatX + q * half * 0.92,
          line + H * (0.014 + (i % 4) * 0.012) * z,
          H * (0.12 - 0.05 * Math.abs(q)) * z,
          H * 0.0045 * z,
          (0.6 - 0.34 * Math.abs(q)) * (0.45 + 0.55 * Math.exp(-p.q * 2.5)),
          t,
          i * 2.1,
        );
      }
      g.globalAlpha = 1;
      lilies.slice(4).forEach(lily);
    }

    /* the great ones going by */
    for (const o of passing) {
      const q = (soar - o.from) / (o.until - o.from);
      if (q <= 0 || q >= 1) continue;
      const { w, h, cv } = o.spr;
      g.drawImage(cv, o.x - w / 2 + Math.sin(t / 700 + o.ph) * H * 0.012, lerp(-h * 0.8, H + h * 0.1, q), w, h);
    }

    /* light first, so that no lantern's light lies over its neighbour's paper */
    for (const { o, p, flick, flare } of now) {
      const r = o.w * 1.4 * p.s * (0.95 + 0.05 * flick + 0.12 * flare);
      g.globalAlpha = Math.min(1, 0.4 * p.heat * flick + 0.22 * flare);
      g.drawImage(o.halo.cv, p.x - r, p.y + o.w * p.s * 0.1 - r, r * 2, r * 2);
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

    for (const { o, p, flick, climb, flare } of drawn) {
      const w = o.w;
      if (o.held && p.q > 0 && p.q < 1 && (o.spark += dt) > 55) {
        o.spark = 0;
        ember(p.x + rnd(-0.1, 0.1) * w * p.s, p.y + FOOT * w * p.s, w * p.s);
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.lean);
      g.scale(p.s, p.s);
      put(g, o.lit, 0, 0);
      // Dim until the flame has taken hold.
      if (p.heat < 1) {
        g.globalAlpha = 0.6 * (1 - p.heat);
        g.fillStyle = "#4a2a52";
        paperPath(g, w);
        g.fill();
        g.globalAlpha = 1;
      }
      if (flare > 0) {
        g.save();
        paperPath(g, w);
        g.clip();
        g.globalAlpha = 0.9 * flare;
        const h = w * 0.7,
          y = (FOOT + (-TOP * 0.8 - FOOT) * climb) * w;
        g.drawImage(o.band.cv, -h, y - h * 0.62, h * 2, h * 1.24);
        g.restore();
      }
      g.translate(0, FOOT * w);
      g.scale(1, 0.9 + 0.5 * (flick - 0.9) + 0.35 * flare);
      put(g, o.flame, 0, 0);
      g.restore();

      /* the number, written on the paper */
      o.box.style.visibility = climb > 0 ? "visible" : "hidden";
      // From its foot upwards, just behind the light.
      const seen = clamp((climb - 0.25) / 0.6, 0, 1) * 150;
      o.hand.style.maskImage =
        seen < 150
          ? `linear-gradient(to top,#000 ${seen - 50}%,transparent ${seen}%)`
          : "none";
      o.box.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.lean}rad) scale(${p.s}) translateY(${-0.145 * w}px)`;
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
