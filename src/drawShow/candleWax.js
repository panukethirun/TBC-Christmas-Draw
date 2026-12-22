// What follows the candle scenes (candleHope.js), single and group alike. The flames leave
// their wicks and go with the figures to the result card, one standing on each. For the
// colour step they melt wax in the band colour, which runs down over the number, joins up and
// sets as the card, the flames still burning along its top. The celebration is a dark church
// full of people passing the light on, candle to candle, from the middle outwards.
import { drawTaper, paintTaper } from "./candleHope.js";
import { LIT, LIT_SHADOW } from "./lanternLight.js";
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  put,
  rgba,
  rnd,
  sheet,
  TAU,
} from "./paintKit.js";

const lerp = (a, b, q) => a + (b - a) * q;
const mix = (a, b, q) => {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(p(a, i), p(b, i), q)))})`;
};
const pxRatio = () => Math.min(devicePixelRatio || 1, 2);

// The box of every figure an element shows, left to right, in viewport pixels.
function figures(e) {
  const out = [],
    walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
    range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    [...n.data].forEach((ch, i) => {
      if (!ch.trim()) return;
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      out.push({ ch, b: range.getBoundingClientRect() });
    });
  return out;
}

/* ---------- the flames go with the number ---------- */

const FLAME = 0.52, // their height on the number, in its em
  SWELL = 1.34; // how much taller they get as the wax gives

// The height a card's flames can have. Two rows of numbers fill the stage, so the upper row
// has less room above it; every card of the round then burns with the same smaller flame.
function flameHeight(card, em) {
  const show = card.closest(".draw-display"),
    q = card.getBoundingClientRect().width / card.offsetWidth || 1,
    round = card.closest(".group-row")?.querySelectorAll(".group-card") ?? [
      card,
    ],
    top = Math.min(...[...round].map((c) => c.getBoundingClientRect().top)),
    room = show ? (top - show.getBoundingClientRect().top) / q : Infinity;
  return clamp((room * 0.98) / SWELL, em * 0.24, em * FLAME);
}

// A flame on the card, over its x, standing at y; base is where it burns from.
function flameOn(card, x, y, h) {
  const k = pxRatio(),
    box = document.createElement("i"),
    { cv, w, h: tall, ox, oy } = paintTaper(h, k),
    glow = paintGlow(h * 1.7, "255,190,104", 0.5);
  box.className = "wax-flame";
  box.style.cssText = `left:${x}px;top:${y}px`;
  glow.cv.style.cssText = `width:${h * 3.4}px;height:${h * 3.4}px;left:${-h * 1.7}px;top:${-h * 2.1}px;opacity:.42`;
  cv.style.cssText = `width:${w}px;height:${tall}px;left:${-ox}px;top:${-oy}px;transform-origin:${ox}px ${oy}px;animation-delay:${-rnd(0, 1)}s`;
  box.append(glow.cv, cv);
  card.append(box);
  return box;
}

/**
 * Brings the number out of the scene: els are the elements showing it there, each with the
 * .wicks it burns from; number is the result card's own, which takes over after ms.
 * stage: the box the wicks are measured in.
 */
export function carryFlames(card, number, els, stage, ms, delay = 0) {
  card.querySelectorAll(".wax-flame, .wax-run").forEach((e) => e.remove());
  const cb = card.getBoundingClientRect(),
    // The stage breathes while a draw is on.
    q = cb.width / card.offsetWidth || 1,
    from = els.flatMap(figures),
    to = figures(number),
    wicks = [...new Set(els.flatMap((e) => e.wicks ?? []))],
    cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize),
    fh = flameHeight(card, em),
    timing = { duration: ms, delay, fill: "backwards" };
  number.style.setProperty("--look-color", LIT);
  number.style.setProperty("--look-text-shadow", LIT_SHADOW);
  if (from.length !== to.length) return;
  const spans = to.map(({ ch, b }, i) => {
    const s = document.createElement("span"),
      f = from[i].b,
      X = (b.left - cb.left) / q,
      Y = (b.top - cb.top) / q,
      size = f.height / b.height,
      dx = (f.left + f.width / 2 - b.left - b.width / 2) / q,
      dy = (f.top + f.height / 2 - b.top - b.height / 2) / q,
      wait = { ...timing, duration: ms * (0.9 + (0.1 * i) / to.length) };
    s.className = "cx wax-figure";
    s.textContent = ch;
    s.style.cssText = `left:${X}px;top:${Y}px;font-size:${em}px;line-height:${b.height / q}px;color:${LIT};text-shadow:${LIT_SHADOW}`;
    card.append(s);
    // Up off the wax, across in a shallow arc, and a breath past its size.
    const move = (x, y, k) => `translate(${x}px, ${y}px) scale(${k})`,
      path = (x, y, k0) => [
        { transform: move(x, y, k0), easing: "cubic-bezier(.45,0,.35,1)" },
        {
          transform: move(x * 0.12, y * 0.12 - em * 0.1, lerp(k0, 1.08, 0.94)),
          offset: 0.68,
          easing: "ease-in-out",
        },
        { transform: move(0, 0, 1) },
      ];
    s.animate(path(dx, dy, size), wait);
    // It heats up like an ember as it comes away from the wax.
    const ink = { color: INK, textShadow: "0 0 0.1em #ffe0a000" };
    s.animate(
      [
        ink,
        { ...ink, offset: 0.1 },
        { color: "#b8451c", textShadow: LIT_SHADOW, offset: 0.24 },
        { color: "#ffc27a", textShadow: LIT_SHADOW, offset: 0.36 },
        { color: LIT, textShadow: LIT_SHADOW, offset: 0.48 },
        { color: LIT, textShadow: LIT_SHADOW },
      ],
      timing,
    );
    const x = X + b.width / q / 2,
      y = Y + (b.height / q) * 0.24,
      flame = flameOn(card, x, y, fh),
      w = wicks[i];
    if (w) {
      const px = (stage.left + w.x - cb.left) / q - x,
        py = (stage.top + w.y - cb.top) / q - y;
      flame.animate(path(px, py, w.h / fh), wait);
      // It trails behind as it is carried.
      const lean = clamp(px / em, -1.6, 1.6) * 15;
      flame.lastChild.animate(
        [
          { rotate: "0deg" },
          { rotate: `${lean}deg`, offset: 0.35 },
          { rotate: `${-lean * 0.25}deg`, offset: 0.76 },
          { rotate: "0deg" },
        ],
        { ...wait, easing: "ease-in-out" },
      );
    }
    return s;
  });
  // The card's own number stands in for the figures in the frame they land.
  const own = number.animate([{ opacity: 0 }, { opacity: 0 }], timing);
  own.onfinish = own.oncancel = () => spans.forEach((s) => s.remove());
}
/** The ink of a number pressed into a lit candle. */
export const INK = "#43190a";

const rooms = new WeakMap();
/** Keeps the scene's room behind the card until its colour step is over. */
export function holdRoom(card, scene, ms) {
  if (!scene.candleRig) return;
  rooms.set(card, scene.candleRig);
  scene.candleRig.leave(ms);
}
/** Whether a room is still held for this card, so its scene must stay on the stage. */
export const roomHeld = (card) => rooms.has(card);
/** Forgets the room of a card whose stage has been cleared. */
export function dropRoom(card) {
  rooms.delete(card);
}

/* ---------- the colour step ---------- */

const RISE = 170, // the flames climb to the card's top edge
  POUR = 820, // the wax runs down
  SET = 330, // and sets
  BURN = 1700; // how long the flames stay on the finished card

/**
 * Forms the card: number is its bare number, layer the card in its band colour. Resolves once
 * the wax has set; the last drops fall and the flames burn down on their own.
 */
export function waxCard(card, number, layer, band) {
  card.querySelectorAll(".wax-run").forEach((e) => e.remove());
  const em = parseFloat(getComputedStyle(number).fontSize),
    w = number.offsetWidth,
    h = number.offsetHeight,
    x0 = number.offsetLeft,
    y0 = number.offsetTop,
    radius = Math.min(
      parseFloat(getComputedStyle(number).borderRadius) || 0,
      h / 2,
    ),
    pad = em * 0.95;
  layer.style.top = `${y0}px`;
  layer.style.clipPath = "inset(0 0 100% 0)";
  // Hot wax: clear and pale under the flames, until it sets.
  const hot = document.createElement("i");
  hot.className = "wax-hot";
  layer.append(hot);

  let flames = [...card.querySelectorAll(".wax-flame")];
  // A scene cut short leaves none: they are lit on the number here.
  if (!flames.length) {
    const cb = card.getBoundingClientRect(),
      q = cb.width / card.offsetWidth || 1,
      fh = flameHeight(card, em);
    flames = figures(number).map(({ b }) =>
      flameOn(
        card,
        (b.left + b.width / 2 - cb.left) / q,
        (b.top - cb.top) / q + (b.height / q) * 0.24,
        fh,
      ),
    );
    flames.forEach((f) =>
      f.animate([{ transform: "scale(0)" }, { transform: "none" }], RISE),
    );
  }
  const at = flames.map((f) => f.offsetLeft - x0);
  flames.forEach((f, i) => {
    const down = f.offsetTop - y0 - em * 0.03;
    f.style.top = `${y0 + em * 0.03}px`;
    f.animate(
      [
        { transform: `translateY(${down}px)`, easing: "ease-out" },
        // It swells as the wax gives, then burns steadily.
        {
          transform: `scale(1.28,${SWELL})`,
          offset: 0.28,
          easing: "ease-in-out",
        },
        { transform: "scale(1.12,1.16)", offset: 0.75 },
        { transform: "none" },
      ],
      { duration: RISE + POUR, delay: i * 25, fill: "backwards" },
    );
  });

  const { cv, g } = sheet(w + pad * 2, h + pad * 2, pxRatio());
  cv.className = "wax-run";
  cv.style.cssText = `left:${x0 - pad}px;top:${y0 - pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px`;
  g.translate(pad, pad);
  card.append(cv);

  /* the runs of wax: one from each flame, and more between as the edge melts */
  const near = (x) => Math.min(...at.map((a) => Math.abs(a - x)));
  const runs = at.map((x) => ({
    x,
    t0: rnd(0, 0.05),
    pace: rnd(1.05, 1.4),
    wide: em * 0.44,
    main: true,
  }));
  for (let x = em * 0.1; x < w; x += em * rnd(0.26, 0.4))
    if (near(x) > em * 0.12)
      runs.push({
        x,
        t0: clamp((near(x) / em) * 0.4, 0.1, 0.38) + rnd(0, 0.12),
        pace: rnd(1.2, 2.2),
        wide: em * rnd(0.26, 0.42),
      });
  const N = Math.round(clamp(w / 5, 60, 130)),
    soft = em * 0.045;
  const frontAt = (x, p) => {
    let sum = 0;
    const flow = (y) => {
      if (y > 0) sum += Math.exp(Math.min(60, y / soft)) - 1;
    };
    for (const r of runs) {
      const u = clamp((p - r.t0) / (0.97 - r.t0), 0, 1),
        d = Math.abs(x - r.x) / lerp(em * 0.08, r.wide, u);
      if (u && d < 1)
        flow((h + em * 0.16) * u ** r.pace * Math.sqrt(1 - d ** 2.8));
    }
    // The sheet that joins them.
    flow((h + em * 0.1) * clamp((p - 0.34) / 0.66, 0, 1) ** 2.4);
    return Math.max(0, soft * Math.log(1 + sum) - em * 0.035);
  };

  const deep = mix(band, "#1c0a04", 0.36),
    light = mix(band, "#fff3d2", 0.5),
    spark = paintGlow(em * 0.06, "255,226,160", 1),
    // Two or three drops that hang under the card, then let go.
    drops = at.map((x, i) => ({
      x: x + rnd(-0.16, 0.16) * em,
      t0: RISE + POUR * rnd(0.8, 0.9) + i * 45,
      r: em * rnd(0.05, 0.068),
    })),
    sparks = [];
  const inside = (fn) => {
    g.save();
    g.beginPath();
    g.roundRect(0, 0, w, h, radius);
    g.clip();
    fn();
    g.restore();
  };

  function drawFront(ys, a) {
    const line = (dy) => {
      g.beginPath();
      let on = false;
      ys.forEach((y, i) => {
        if (y < em * 0.02) return void (on = false);
        const x = (i / N) * w;
        if (on) g.lineTo(x, y - dy);
        else g.moveTo(x, y - dy);
        on = true;
      });
    };
    g.lineJoin = g.lineCap = "round";
    inside(() => {
      // Its light on what is still bare.
      g.globalCompositeOperation = "lighter";
      g.strokeStyle = "#ffb45c";
      for (const width of [0.08, 0.17, 0.28, 0.4]) {
        line(0);
        g.globalAlpha = 0.045 * a;
        g.lineWidth = em * width;
        g.stroke();
      }
      g.globalCompositeOperation = "source-over";
      // Thick at its edge: darker where it curves under, with a rounded, shining lip.
      g.beginPath();
      g.moveTo(0, -1);
      ys.forEach((y, i) => g.lineTo((i / N) * w, y));
      g.lineTo(w, -1);
      g.clip();
      for (const [dy, width, c, q] of [
        [0, 0.34, deep, 0.07],
        [0, 0.24, deep, 0.09],
        [0, 0.15, deep, 0.13],
        [0.07, 0.07, light, 0.35],
        [0.066, 0.04, light, 0.5],
        [0, 0.03, deep, 0.6],
        [0.07, 0.014, "#fffaf0", 0.85],
      ]) {
        line(em * dy);
        g.globalAlpha = q * a;
        g.strokeStyle = c;
        g.lineWidth = em * width;
        g.stroke();
      }
    });
  }
  function drawDrops(t) {
    for (const d of drops) {
      const a = t - d.t0;
      if (a < 0) continue;
      const grow = easeOut(clamp(a / 210, 0, 1)),
        gone = a - 250,
        neck = gone > 0 ? 1 - easeOut(clamp(gone / 240, 0, 1)) : 1,
        tip = h + em * 0.17 * grow * neck,
        r = d.r * (0.5 + 0.5 * grow) * (0.45 + 0.55 * neck);
      g.globalAlpha = 1;
      if (neck > 0.02) {
        g.save();
        g.beginPath();
        g.rect(-pad, h - 0.5, w + pad * 2, pad);
        g.clip();
        g.fillStyle = band;
        g.beginPath();
        g.moveTo(d.x - r * 2.3, h - 1);
        g.quadraticCurveTo(d.x - r * 0.9, h + r * 0.4, d.x - r, tip - r);
        g.arc(d.x, tip - r, r, Math.PI, 0, true);
        g.quadraticCurveTo(d.x + r * 0.9, h + r * 0.4, d.x + r * 2.3, h - 1);
        g.fill();
        g.fillStyle = light;
        g.globalAlpha = 0.8 * neck;
        g.beginPath();
        g.ellipse(
          d.x - r * 0.35,
          tip - r * 1.2,
          r * 0.2,
          r * 0.5,
          0.15,
          0,
          TAU,
        );
        g.fill();
        g.restore();
      }
      if (gone > 0) {
        const f = clamp(gone / 340, 0, 1),
          y = h + em * (0.17 + 0.62 * f * f);
        g.globalAlpha = 1 - f ** 3;
        g.fillStyle = band;
        g.beginPath();
        g.moveTo(d.x, y - d.r * 2.6);
        g.quadraticCurveTo(d.x + d.r * 0.9, y - d.r * 0.9, d.x + d.r * 0.8, y);
        g.arc(d.x, y, d.r * 0.8, 0, Math.PI);
        g.quadraticCurveTo(d.x - d.r * 0.9, y - d.r * 0.9, d.x, y - d.r * 2.6);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  const born = performance.now();
  let last = born,
    due = 0,
    whole = false;
  const frame = (now) => {
    const t = now - born,
      dt = clamp(now - last, 0, 50),
      p = clamp((t - RISE) / POUR, 0, 1),
      cool = clamp((t - RISE - POUR) / SET, 0, 1);
    last = now;
    g.clearRect(-pad, -pad, w + pad * 2, h + pad * 2);
    if (p > 0 && !whole) {
      const ys = Array.from({ length: N + 1 }, (_, i) =>
        frontAt((i / N) * w, p),
      );
      if (p < 1) {
        // The holly on the corners reaches past the card, so the mask does too.
        const over = (y) => -em * 0.3 * clamp(y / (em * 0.4), 0, 1),
          out = em * 0.25,
          top = ys.map((y, i) => [(i / N) * w, over(y)]),
          foot = ys.map((y, i) => [(i / N) * w, y]).reverse();
        layer.style.clipPath = `polygon(${[
          [-out, over(ys[0])],
          ...top,
          [w + out, over(ys[N])],
          [w + out, ys[N]],
          ...foot,
          [-out, ys[0]],
        ]
          .map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`)
          .join(",")})`;
        drawFront(ys, 1 - clamp((p - 0.9) / 0.1, 0, 1));
      } else {
        whole = true;
        layer.style.clipPath = "none";
      }
    }
    hot.style.opacity = 1 - easeInOut(cool);
    drawDrops(t);
    /* sparks off the flames while the wax runs */
    if (p < 1)
      for (due += dt * 0.035; due > 1; due--)
        sparks.push({
          x: at[Math.floor(rnd(0, at.length))] + rnd(-0.08, 0.08) * em,
          y: -em * 0.3,
          vx: rnd(-0.35, 0.35) * em,
          vy: -rnd(0.5, 1.2) * em,
          life: rnd(260, 520),
          age: 0,
        });
    g.globalCompositeOperation = "lighter";
    for (const s of sparks) {
      const f = (s.age += dt) / s.life;
      if (f >= 1) continue;
      const r = em * 0.05 * (1 - f * 0.5);
      s.x += (s.vx * dt) / 1000;
      s.y += (s.vy * dt) / 1000;
      g.globalAlpha = 1 - f;
      g.drawImage(spark.cv, s.x - r, s.y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  };
  frame(born);
  const loop = (now) => {
    // Taken off the stage with its card, or run dry.
    if (!cv.isConnected) return;
    if (now - born > RISE + POUR + 900) return cv.remove();
    frame(Math.max(now, last));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  // The weight of the wax as it reaches the foot of the card.
  card.animate(
    [
      { transform: "none", easing: "ease-out" },
      { transform: "translateY(.035em) scale(1.02,.985)", offset: 0.4 },
      { transform: "translateY(-.012em) scale(.995,1.01)", offset: 0.72 },
      { transform: "none" },
    ],
    { delay: RISE + POUR * 0.86, duration: 420 },
  );
  // The flames burn on through the celebration, then go out.
  flames.forEach((f, i) => {
    f.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: "scale(1.05,1.25)", opacity: 1, offset: 0.35 },
        { transform: "scale(.3,.1)", opacity: 0 },
      ],
      {
        delay: RISE + POUR + SET + BURN + i * 90,
        duration: 260,
        easing: "ease-in",
        fill: "forwards",
      },
    ).onfinish = () => f.remove();
  });
  return new Promise((done) =>
    setTimeout(
      () => {
        rooms.get(card)?.fade(700);
        rooms.delete(card);
        done();
      },
      RISE + POUR + SET,
    ),
  );
}

/* ---------- the celebration ---------- */

// A hand candle with its paper guard, origin at the wick.
function paintHand(h, band, k) {
  const s = sheet(h * 0.9, h * 1.3, k),
    { g } = s,
    w = h * 0.13;
  s.ox = h * 0.45;
  s.oy = h * 0.12;
  g.translate(s.ox, s.oy);
  g.strokeStyle = "#5a2f14";
  g.lineWidth = w * 0.16;
  g.beginPath();
  g.moveTo(0, w * 0.4);
  g.lineTo(0, -w * 0.25);
  g.stroke();
  const wax = g.createLinearGradient(0, 0, 0, h);
  wax.addColorStop(0, "#fff6d6");
  wax.addColorStop(0.3, "#f3d49a");
  wax.addColorStop(1, "#8a6a45");
  g.fillStyle = wax;
  g.beginPath();
  g.roundRect(-w / 2, w * 0.2, w, h, w * 0.3);
  g.fill();
  // The guard catches the light: a cup of paper in cream or a winner's colour.
  const cup = g.createLinearGradient(0, h * 0.42, 0, h * 0.78);
  cup.addColorStop(0, mix(band, "#fff2cc", 0.55));
  cup.addColorStop(1, mix(band, "#1d120a", 0.35));
  g.fillStyle = cup;
  g.beginPath();
  g.moveTo(-h * 0.21, h * 0.44);
  g.lineTo(-h * 0.1, h * 0.76);
  g.quadraticCurveTo(0, h * 0.81, h * 0.1, h * 0.76);
  g.lineTo(h * 0.21, h * 0.44);
  g.fill();
  g.fillStyle = mix(band, "#fff8e2", 0.72);
  g.beginPath();
  g.ellipse(0, h * 0.44, h * 0.21, h * 0.05, 0, 0, TAU);
  g.fill();
  g.fillStyle = "#fff0c4";
  g.fillRect(-w / 2, h * 0.3, w, h * 0.15);
  return s;
}

/**
 * The light is passed on along the foot of the stage, from the middle outwards, and sparks of
 * it rise. g draws in stage pixels (W x H); cards: { x, y, w, h, r }, the middle, size and
 * corner of each; bands: their colours; alive(): false once something else has the stage.
 */
export function candleWave({ g, W, H, cards, bands, alive, ms }) {
  const k = pxRatio(),
    tall = H * 0.17,
    own = [...new Set(bands)],
    hands = ["#d9c496", ...own].map((c) => {
      const lit = paintHand(tall, c, k),
        unlit = paintHand(tall, c, k);
      unlit.g.globalCompositeOperation = "source-atop";
      unlit.g.fillStyle = "rgba(8,28,21,.62)";
      unlit.g.fillRect(-unlit.ox, -unlit.oy, unlit.w, unlit.h);
      return { lit, unlit };
    }),
    fh = H * 0.075,
    taper = paintTaper(fh, k),
    halo = paintGlow(H * 0.14, "255,192,104", 0.5),
    glint = paintGlow(H * 0.016, "255,226,164", 1),
    tints = own.map((c) => paintGlow(H * 0.016, rgba(c, 1).slice(5, -3), 1));
  const people = [];
  [
    [0.93, 0.72, 0.074],
    [1.0, 1, 0.1],
  ].forEach(([y, s, step], row) => {
    const n = Math.ceil(W / (H * step));
    for (let i = 0; i <= n; i++) {
      const x = ((i + (row ? 0.5 : 0) + rnd(-0.18, 0.18)) / n) * W,
        far = Math.abs(x - W / 2) / (W / 2);
      people.push({
        x,
        y: H * y - tall * s * 0.42 + rnd(-0.02, 0.02) * H,
        s: s * rnd(0.92, 1.08),
        spr: hands[i % 2 ? 0 : 1 + (Math.floor(i / 2) % own.length)],
        up: far * 260 + rnd(0, 70),
        lit: 150 + far * 640 + row * 60 + rnd(0, 50),
        ph: rnd(0, TAU),
      });
    }
  });
  const lights = Array.from({ length: 70 }, (_, i) => {
    const p = people[Math.floor(rnd(0, people.length))];
    return {
      x: p.x,
      y: p.y,
      t0: p.lit + rnd(0, 380),
      life: rnd(700, 1250),
      rise: H * rnd(0.25, 0.75),
      r: H * rnd(0.005, 0.015),
      spr: i % 3 ? glint : tints[i % tints.length],
      ph: rnd(0, TAU),
    };
  });
  const t0 = performance.now();
  const step = (now) => {
    if (!alive()) return;
    const t = now - t0;
    g.clearRect(0, 0, W, H);
    if (t >= ms) return;
    const out = clamp((ms - t) / 380, 0, 1),
      sink = (1 - out) ** 2 * H * 0.07;
    g.save();
    // Everything passes behind the cards.
    g.beginPath();
    g.rect(0, 0, W, H);
    for (const c of cards)
      g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
    g.clip("evenodd");

    /* warm light round the cards, and along the foot as it fills with candles */
    g.globalCompositeOperation = "lighter";
    const burst = Math.exp(-t / 520);
    for (const c of cards) {
      const rx = c.w * (0.72 + 0.25 * easeOut(clamp(t / 700, 0, 1))),
        ry = c.h * (1 + 0.5 * easeOut(clamp(t / 700, 0, 1)));
      g.globalAlpha = (0.14 + 0.5 * burst) * out;
      g.drawImage(halo.cv, c.x - rx, c.y - ry, rx * 2, ry * 2);
    }
    const wash = g.createLinearGradient(0, H * 0.55, 0, H);
    wash.addColorStop(0, "rgba(255,170,80,0)");
    wash.addColorStop(1, "rgba(255,170,80,.26)");
    g.globalAlpha = clamp(t / 800, 0, 1) * out;
    g.fillStyle = wash;
    g.fillRect(0, H * 0.55, W, H * 0.45);

    for (const q of lights) {
      const a = t - q.t0,
        f = a / q.life;
      if (f <= 0 || f >= 1) continue;
      const x = q.x + Math.sin(a / 260 + q.ph) * H * 0.018;
      g.globalAlpha =
        Math.min(1, f * 6) *
        (1 - f) *
        (0.7 + 0.3 * Math.sin(a / 55 + q.ph)) *
        out;
      const r = q.r * 1.3,
        y = q.y - q.rise * easeOut(f);
      g.drawImage(q.spr.cv, x - r, y - r, r * 2, r * 2);
    }

    for (const p of people) {
      const a = t - p.up;
      if (a < 0) continue;
      const u = clamp(a / 300, 0, 1),
        // Held up, a little too high at first.
        y =
          p.y +
          sink +
          (1 - u) ** 3 * tall * 1.3 -
          Math.sin(Math.PI * u) * tall * 0.1 +
          Math.sin(t / 420 + p.ph) * H * 0.004,
        b = t - p.lit;
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = out;
      g.save();
      g.translate(p.x, y);
      g.scale(p.s, p.s);
      put(g, b < 0 ? p.spr.unlit : p.spr.lit, 0, 0);
      g.restore();
      if (b < 0) continue;
      const q = easeOut(clamp(b / 160, 0, 1)),
        r = H * 0.1 * p.s * (1 + 0.7 * Math.exp(-b / 150));
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = (0.3 + 0.35 * Math.exp(-b / 150)) * q * out;
      g.drawImage(halo.cv, p.x - r, y - fh * 0.4 - r, r * 2, r * 2);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = out;
      drawTaper(g, taper, p.x, y, q * p.s, t, p.ph);
    }
    g.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
