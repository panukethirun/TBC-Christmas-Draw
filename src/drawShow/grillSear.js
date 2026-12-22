// What follows the pork grill (porkGrill.js). Smoke rolls over the stove as the numbers leave
// it. For the colour step red-hot grill bars burn across behind the number and spread until
// they meet: the card, which cools to its band colour. The celebration tosses the greens.
import {
  chilli,
  LEAVES,
  lettuce,
  lime,
  paintSlice,
  paintSmoke,
  slice,
} from "./porkGrill.js";
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  pick,
  put,
  rnd,
  sheet,
  TAU,
} from "./paintKit.js";

/** Smoke covers the grill inside host and thins out over the empty stage. */
export function smokeAway(host, ms) {
  const root = host.querySelector(".pg-stage");
  if (!root) return;
  root.smokeOff?.(ms);
  root.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
    duration: ms * 0.9,
    fill: "forwards",
  });
}

/* ---------- the colour step ---------- */

const HEAT = 330, // the bars burn across
  FILL = 560, // and spread until they meet
  COOL = 460; // the glow goes out of the card

/**
 * Forms the card: number is its bare number, layer the card in its band colour. Resolves
 * once the whole card is there; the last of the smoke drifts off on its own.
 */
export function searCard(card, number, layer) {
  card.querySelectorAll(".sear").forEach((e) => e.remove());
  const cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize),
    w = card.offsetWidth,
    h = card.offsetHeight,
    radius = Math.min(parseFloat(cs.borderRadius) || 0, h / 2),
    pad = em * 1.1,
    k = Math.min(devicePixelRatio || 1, 2),
    { cv, g } = sheet(w + pad * 2, h + pad * 2, k);
  cv.className = "sear";
  cv.style.cssText = `position:absolute;z-index:3;pointer-events:none;left:${-pad}px;top:${-pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px`;
  g.translate(pad, pad);
  layer.style.clipPath = "inset(50%)";
  // The number again, over the heat, so it stays clear all the way.
  // Not a .cl: those wear the card's frame and holly, which would give the band away.
  const digits = document.createElement("div"),
    ink = getComputedStyle(layer);
  digits.className = "cx sear";
  digits.textContent = layer.textContent;
  digits.style.cssText = `inset:0;z-index:4;text-align:center;box-sizing:border-box;padding:${ink.padding};border:${ink.borderTopWidth} solid transparent;color:${ink.color};text-shadow:${ink.textShadow};font-family:${ink.fontFamily};font-weight:${ink.fontWeight};font-variant-numeric:${ink.fontVariantNumeric};letter-spacing:${ink.letterSpacing};white-space:nowrap`;
  card.append(cv, digits);

  // The bars lean like the marks on the meat. x: where bar i crosses the card's middle.
  const LEAN = 0.5,
    pitch = em * 0.5,
    n = Math.ceil((w + h * LEAN) / pitch) + 1,
    bars = Array.from({ length: n }, (_, i) => ({
      x: w / 2 + (i - (n - 1) / 2) * pitch,
      wait: (i / n) * 0.42,
      up: i % 2 === 0,
    })),
    lean = (y) => (h / 2 - y) * LEAN;
  const smoke = paintSmoke(em * 0.4),
    spark = paintGlow(em * 0.06, "255,176,92", 1);
  let puffs = [],
    bits = [],
    due = 0;

  const born = performance.now();
  let last = born;
  const frame = (now) => {
    const t = now - born,
      dt = Math.min(50, now - last),
      s = dt / 1000,
      cool = clamp((t - HEAT - FILL * 0.72) / COOL, 0, 1);
    last = now;
    g.clearRect(-pad, -pad, w + pad * 2, h + pad * 2);

    const shapes = bars.map((b) => {
      const run = easeInOut(clamp((t / HEAT - b.wait) / 0.58, 0, 1)),
        wide = easeInOut(
          clamp((t - HEAT * (0.55 + b.wait)) / (FILL * 0.8), 0, 1),
        ),
        half = em * 0.022 * Math.min(1, run * 4) + wide * (pitch * 0.5),
        y0 = b.up ? h * (1 - run) : 0,
        y1 = b.up ? h : h * run;
      return { ...b, run, wide, half, y0, y1 };
    });
    const whole = t > HEAT + FILL;
    if (whole) layer.style.clipPath = "none";
    else {
      const d = shapes
        .filter((b) => b.run > 0)
        .map(({ x, half, y0, y1 }) =>
          [
            [x + lean(y0) - half - 0.4, y0],
            [x + lean(y0) + half + 0.4, y0],
            [x + lean(y1) + half + 0.4, y1],
            [x + lean(y1) - half - 0.4, y1],
          ]
            .map(
              ([u, v], i) => `${i ? "L" : "M"}${u.toFixed(1)} ${v.toFixed(1)}`,
            )
            .join(""),
        )
        .join("Z");
      layer.style.clipPath = d ? `path("${d}Z")` : "inset(50%)";
    }

    /* the heat in the card */
    g.save();
    g.beginPath();
    g.roundRect(0, 0, w, h, radius);
    g.clip();
    g.lineCap = "butt";
    if (cool < 1)
      for (const b of shapes) {
        if (!b.run) continue;
        const line = (dx, width, col) => {
          g.strokeStyle = col;
          g.lineWidth = width;
          g.beginPath();
          g.moveTo(b.x + dx + lean(b.y0), b.y0);
          g.lineTo(b.x + dx + lean(b.y1), b.y1);
          g.stroke();
        };
        const hot = 1 - cool,
          narrow = 1 - b.wide;
        // Iron red where the bar has been, and still white-hot along its edges. Painted over
        // the stage rather than added to it: on the green, added light would turn yellow.
        line(
          0,
          b.half * 2 + 1,
          `rgba(126,28,10,${hot * (0.96 - b.wide * 0.4)})`,
        );
        line(0, em * 0.034, `rgba(236,78,26,${0.95 * narrow * hot})`);
        line(0, em * 0.012, `rgba(255,172,112,${0.9 * narrow * hot})`);
        if (b.wide > 0 && b.wide < 1)
          for (const e of [-1, 1]) {
            line(e * b.half, em * 0.06, `rgba(222,66,22,${0.6 * hot})`);
            line(e * b.half, em * 0.016, `rgba(255,166,104,${0.9 * hot})`);
          }
      }
    g.restore();
    // A hot edge once the bars have met.
    const rim = Math.sin(
      Math.PI * clamp((t - HEAT - FILL * 0.5) / (FILL * 0.5 + COOL), 0, 1),
    );
    if (rim > 0) {
      g.globalCompositeOperation = "lighter";
      for (const [width, a] of [
        [0.26, 0.05],
        [0.14, 0.09],
        [0.06, 0.2],
        [0.02, 0.55],
      ]) {
        g.strokeStyle = `rgba(255,92,34,${a * rim})`;
        g.lineWidth = em * width;
        g.beginPath();
        g.roundRect(0, 0, w, h, radius);
        g.stroke();
      }
      g.globalCompositeOperation = "source-over";
    }

    /* sizzle: smoke off the hot bars, and sparks */
    if (t < HEAT + FILL + COOL * 0.3)
      for (due += dt; due > 26; due -= 26) {
        const b = pick(shapes);
        if (!b.run) continue;
        const y = rnd(b.y0, b.y1),
          x = clamp(b.x + lean(y), 0, w);
        puffs.push({
          s: pick(smoke),
          x,
          y: y * 0.7,
          vx: rnd(-0.15, 0.15) * em,
          vy: -rnd(0.5, 1.2) * em,
          size: rnd(0.5, 1.1),
          a: rnd(0, TAU),
          va: rnd(-1, 1),
          life: rnd(480, 860),
          age: 0,
        });
        bits.push({
          x,
          y,
          vx: rnd(-0.9, 0.9) * em,
          vy: -rnd(0.4, 2) * em,
          life: rnd(260, 560),
          age: 0,
        });
      }
    puffs = puffs.filter((q) => (q.age += dt) < q.life);
    for (const q of puffs) {
      const f = q.age / q.life,
        r = em * 0.4 * q.size * (0.5 + 1.1 * easeOut(f));
      q.x += q.vx * s;
      q.y += q.vy * s;
      g.save();
      g.globalAlpha = 0.5 * Math.min(1, f * 5) * (1 - f);
      g.translate(q.x, q.y);
      g.rotate(q.a + (q.age / 1000) * q.va);
      g.drawImage(q.s.cv, -r, -r, r * 2, r * 2);
      g.restore();
    }
    g.globalCompositeOperation = "lighter";
    bits = bits.filter((q) => (q.age += dt) < q.life);
    for (const q of bits) {
      const r = em * 0.05 * (1.1 - (q.age / q.life) * 0.6);
      q.vy += em * 2.6 * s;
      q.x += q.vx * s;
      q.y += q.vy * s;
      g.globalAlpha = 1 - q.age / q.life;
      g.drawImage(spark.cv, q.x - r, q.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  };
  frame(born);
  const loop = (now) => {
    // Taken off the stage with its card, or gone cold.
    if (!cv.isConnected) return;
    if (now - born > HEAT + FILL + COOL + 700) {
      cv.remove();
      digits.remove();
      return;
    }
    frame(Math.max(now, last));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  // Pressed onto the bars, then let go.
  card.animate(
    [
      { transform: "none", easing: "ease-out" },
      { transform: "scale(.965)", offset: 0.35, easing: "ease-in-out" },
      { transform: "scale(1.035)", offset: 0.76, easing: "ease-in-out" },
      { transform: "none" },
    ],
    { duration: HEAT + FILL + COOL * 0.5 },
  );
  return new Promise((r) => setTimeout(r, HEAT + FILL + COOL * 0.8));
}

/* ---------- the celebration ---------- */

/**
 * Pork, lettuce, lime and chillies tossed up round the cards, with embers off the fire. g draws in
 * stage pixels (W x H); cards: { x, y, w, h, r }, the middle, size and corner of each;
 * alive(): false once something else has the stage.
 */
export function greensToss({ g, W, H, cards, alive, ms }) {
  const k = Math.min(devicePixelRatio || 1, 2),
    z = H * 0.1,
    make = (draw) => {
      const s = sheet(z * 1.3, z * 1.3, k);
      s.ox = s.oy = z * 0.65;
      s.g.translate(z * 0.65, z * 0.65);
      draw(s.g);
      return s;
    },
    leaves = LEAVES.map((tone) =>
      make((q) => lettuce(q, -z * 0.5, 0, z, 0, tone)),
    ),
    pork = ["neck", "belly", "chop", "thigh"].map((kind) =>
      make((q) => {
        const w = z * 1.05;
        q.drawImage(
          paintSlice(slice(kind), w, k, "done", rnd(-0.8, -0.3)).cv,
          -w / 2,
          -w * 0.31,
          w,
          w * 0.62,
        );
      }),
    ),
    pictures = [
      ...leaves,
      ...pork,
      make((q) => lime(q, 0, 0, z * 0.32)),
      make((q) => lime(q, 0, 0, z * 0.32)),
      make((q) => chilli(q, -z * 0.4, -z * 0.03, z * 0.85, 0)),
      make((q) => chilli(q, -z * 0.4, -z * 0.03, z * 0.7, 0)),
      // Rings of spring onion.
      make((q) => {
        for (const [r, width, c] of [
          [0.17, 0.09, "#6f9c5c"],
          [0.15, 0.05, "#cfe0ae"],
          [0.07, 0.03, "#a9c987"],
        ]) {
          q.strokeStyle = c;
          q.lineWidth = z * width;
          q.beginPath();
          q.arc(0, 0, z * r, 0, TAU);
          q.stroke();
        }
      }),
    ],
    glow = paintGlow(H * 0.012, "255,166,84", 1);
  // Up from below the stage, a wide toss that comes back down before the end.
  const greens = Array.from({ length: 46 }, (_, i) => {
      const near = rnd(0.6, 1.35),
        peak = H * rnd(0.55, 1.08),
        up = rnd(560, 760);
      return {
        s: pictures[(i * 5) % pictures.length],
        x: ((i * 0.618) % 1) * W,
        dx: rnd(-0.09, 0.09) * W,
        peak,
        up,
        t0: rnd(0, 420),
        near,
        a: rnd(0, TAU),
        va: rnd(-4.5, 4.5),
        roll: rnd(2, 6),
      };
    }).sort((a, b) => a.near - b.near),
    embers = cards.flatMap((c) =>
      Array.from({ length: Math.round(120 / cards.length) }, () => {
        const a = rnd(0, TAU),
          side = Math.random() < c.w / (c.w + c.h),
          v = Math.random() < 0.5 ? -0.5 : 0.5;
        return {
          x: c.x + (side ? rnd(-0.5, 0.5) : v) * c.w,
          y: c.y + (side ? v : rnd(-0.5, 0.5)) * c.h,
          dx: Math.cos(a) * H * rnd(0.03, 0.24),
          dy: Math.sin(a) * H * rnd(0.02, 0.16),
          rise: H * rnd(0.1, 0.36),
          r: H * rnd(0.004, 0.011),
          life: rnd(800, 1800),
          ph: rnd(0, TAU),
        };
      }),
    );

  const t0 = performance.now();
  const step = (now) => {
    if (!alive()) return;
    const t = now - t0;
    g.clearRect(0, 0, W, H);
    if (t >= ms) return;
    g.globalCompositeOperation = "lighter";
    for (const q of embers) {
      if (t > q.life) continue;
      const e = 1 - Math.exp(-t / 240),
        u = t / q.life,
        x = q.x + q.dx * e + Math.sin(t / 190 + q.ph) * H * 0.009,
        y = q.y + q.dy * e - q.rise * u ** 1.4;
      g.globalAlpha =
        (1 - u) * (0.7 + 0.3 * Math.sin(t / 55 + q.ph)) * Math.min(1, t / 60);
      g.drawImage(glow.cv, x - q.r, y - q.r, q.r * 2, q.r * 2);
    }
    g.globalCompositeOperation = "source-over";
    // The greens pass behind the cards, so the numbers stay clear.
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    for (const c of cards)
      g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
    g.clip("evenodd");
    for (const o of greens) {
      const a = t - o.t0;
      if (a < 0) continue;
      const q = a / o.up,
        y = H + z - (o.peak + z) * (1 - (1 - q) ** 2);
      if (q > 1 && y > H + z) continue;
      g.save();
      g.globalAlpha = clamp((ms - t) / 260, 0, 1);
      g.translate(o.x + (o.dx * a) / 1000, y);
      g.rotate(o.a + (a / 1000) * o.va);
      g.scale(
        o.near,
        o.near * (0.35 + 0.65 * Math.abs(Math.cos((a / 1000) * o.roll + o.a))),
      );
      put(g, o.s, 0, 0);
      g.restore();
    }
    g.restore();
    g.globalAlpha = 1;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
