// What follows the group's sky lanterns (lanternNight.js). Every lantern
// floats on up out of the picture and leaves its number behind, bare and glowing. For the
// colour step a flame is lit under the number and a paper lantern in the band colour fills
// with its light, until it is the card. The celebration lets go a flock of small lanterns.
import { paintFar, paintFlame, PAPERS } from "./lanternNight.js";
import { writeNumber } from "./lanternNumber.js";
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  pick,
  put,
  rgba,
  rnd,
  sheet,
  TAU,
} from "./paintKit.js";

const lerp = (a, b, q) => a + (b - a) * q;

/* ---------- the lantern floats away ---------- */

// The number once it has left its lantern: pale candlelight, the same for every winner.
export const LIT = "#fff1d0",
  LIT_SHADOW =
    "0 0 0.09em #ffe6b0b3, 0 0 0.42em #ffdfa866, 0 0.03em 0.08em #0009";

/** The lanterns of the scene inside host rise out of the picture and the night fades. */
export function floatAway(host, ms) {
  const root = host.querySelector(".ln-stage");
  if (!root) return;
  root.floatOff?.(ms * 0.95);
  root.animate([{ opacity: 1 }, { opacity: 1, offset: 0.42 }, { opacity: 0 }], {
    duration: ms * 0.92,
    fill: "forwards",
  });
}

/**
 * The number goes from ink on the paper to a light of its own: the handwriting burns away and
 * leaves the figures of the result card, glowing. number is in card, with its middle at x, y;
 * the caller moves the card.
 */
export function lightNumber(card, number, x, y, ms, delay) {
  number.style.setProperty("--look-color", LIT);
  number.style.setProperty("--look-text-shadow", LIT_SHADOW);
  const from = { color: "#a5321a00", textShadow: "none" };
  const em = parseFloat(getComputedStyle(number).fontSize),
    hand = writeNumber(card, number.textContent, em, Math.min(devicePixelRatio || 1, 2), x, y);
  hand.animate(
    [
      { opacity: 1, filter: "none" },
      { opacity: 1, filter: "none", offset: 0.2 },
      { opacity: 0, filter: `blur(${em * 0.05}px) brightness(2.6)`, offset: 0.34 },
      { opacity: 0 },
    ],
    { duration: ms, delay, fill: "both" },
  ).finished.then(
    () => hand.remove(),
    () => hand.remove(),
  );
  number.animate(
    [
      from,
      { ...from, offset: 0.27 },
      // It heats up like an ember as the flame goes by.
      { color: "#c8502a", textShadow: LIT_SHADOW, offset: 0.36 },
      { color: "#ffc27a", textShadow: LIT_SHADOW, offset: 0.42 },
      { color: LIT, textShadow: LIT_SHADOW, offset: 0.5 },
      { color: LIT, textShadow: LIT_SHADOW },
    ],
    { duration: ms, delay, fill: "backwards" },
  );
}

/* ---------- the colour step ---------- */

const KINDLE = 260, // the flame takes
  FILL = 640, // the paper fills with light
  COOL = 420; // the last of the light goes

/**
 * Forms the card: number is its bare number, layer the card in its band colour. Resolves
 * once the whole card is there; the last sparks burn out on their own.
 */
export function kindleCard(card, number, layer, band) {
  card.querySelectorAll(".kindle").forEach((e) => e.remove());
  const cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize),
    w = card.offsetWidth,
    h = card.offsetHeight,
    hw = w / 2,
    hh = h / 2,
    radius = Math.min(parseFloat(cs.borderRadius) || 0, hh),
    pad = em * 1.1,
    k = Math.min(devicePixelRatio || 1, 2),
    { cv, g } = sheet(w + pad * 2, h + pad * 2, k);
  cv.className = "kindle";
  cv.style.cssText = `position:absolute;z-index:3;pointer-events:none;left:${-pad}px;top:${-pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px`;
  g.translate(pad + hw, pad + hh);
  layer.style.clipPath = "circle(0)";
  // The paper lit from inside: bright over the flame, darker where it turns away.
  const lit = document.createElement("i");
  lit.style.cssText = `position:absolute;inset:0;z-index:-1;border-radius:inherit;background:radial-gradient(ellipse 62% 105% at 50% 104%,#fff6d2 0,#ffe2a0d9 26%,#ffd38a59 58%,transparent 100%),linear-gradient(90deg,#3a0e0773,transparent 20%,transparent 80%,#3a0e0773)`;
  layer.append(lit);
  card.append(cv);

  const flame = paintFlame(em * 0.13, k),
    spark = paintGlow(em * 0.07, "255,224,160", 1),
    tinted = paintGlow(
      em * 0.07,
      rgba(band, 1).slice(5, -3).replace(/,$/, ""),
      1,
    ),
    sparks = [];
  const add = (o) => sparks.push({ age: 0, ph: rnd(0, TAU), s: 1, ...o });
  // Small lights drawn in to where the flame takes.
  for (let i = 0; i < 14; i++)
    add({ a: rnd(-Math.PI, 0.3), r: em * rnd(0.6, 1.2), life: KINDLE + 40 });

  // The outline of the light: a paper lantern over the flame, narrow at the foot, that swells
  // until it holds the whole card.
  const outline = (p) => {
    const a = lerp(em * 0.1, hw * 1.42, easeInOut(p) * 0.8 + p * p * 0.2),
      b = lerp(em * 0.12, h * 1.42, easeOut(p) * 0.6 + easeInOut(p) * 0.4);
    return Array.from({ length: 61 }, (_, i) => {
      const t = Math.PI * (1 - i / 60),
        c = Math.cos(t),
        v = Math.sin(t) ** 0.62,
        slim = lerp(0.58 + 0.42 * easeOut(Math.min(1, v / 0.7)), 1, p * p);
      return [
        a * slim * Math.sign(c) * Math.abs(c) ** 0.62,
        hh - b * v,
      ];
    });
  };
  // A point of it kept on the card.
  const onCard = ([x, y]) => {
    let X = clamp(x, -hw, hw),
      Y = clamp(y, -hh, hh);
    const cx = hw - radius,
      cy = hh - radius,
      dx = Math.abs(X) - cx,
      dy = Math.abs(Y) - cy,
      d = Math.hypot(dx, dy);
    if (dx > 0 && dy > 0 && d > radius) {
      X = Math.sign(X) * (cx + (dx / d) * radius);
      Y = Math.sign(Y) * (cy + (dy / d) * radius);
    }
    return [X, Y];
  };

  const born = performance.now();
  let last = born,
    due = 0,
    whole = false;
  const frame = (now) => {
    const t = now - born,
      dt = Math.min(50, now - last),
      p = clamp((t - KINDLE) / FILL, 0, 1),
      cool = clamp((t - KINDLE - FILL * 0.8) / COOL, 0, 1),
      flick = 1 + 0.09 * Math.sin(t / 37) * Math.sin(t / 61);
    last = now;
    g.clearRect(-hw - pad, -hh - pad, w + pad * 2, h + pad * 2);
    lit.style.opacity = 1 - easeInOut(cool);
    g.globalCompositeOperation = "lighter";
    if (p > 0 && !whole) {
      const pts = outline(p);
      if (p < 1)
        layer.style.clipPath = `polygon(${[
          [pts[0][0], hh + em * 0.5],
          ...pts,
          [pts[60][0], hh + em * 0.5],
        ]
          .map(([x, y]) => `${(x + hw).toFixed(1)}px ${(y + hh).toFixed(1)}px`)
          .join(",")})`;
      else {
        whole = true;
        layer.style.clipPath = "none";
        for (let i = 0; i < 16; i++)
          add({
            x: rnd(-hw, hw),
            y: -hh,
            vx: rnd(-0.4, 0.4) * em,
            vy: -rnd(0.5, 1.5) * em,
            life: rnd(300, 560),
            c: i % 2,
          });
      }
      // The edge of the light, with sparks going up from it.
      const edge = pts.map(onCard);
      for (due += dt * 0.07; due > 1; due--) {
        const [x, y] = edge[Math.floor(rnd(8, 53))];
        add({
          x,
          y,
          vx: rnd(-0.3, 0.3) * em,
          vy: -rnd(0.4, 1.3) * em,
          life: rnd(320, 620),
          c: Math.random() < 0.4,
        });
      }
    }
    if (p > 0 && cool < 1) {
      const pts = outline(p),
        [x0] = pts[0],
        edge = pts
          .flatMap(([x, y], i) => {
            // Closer together up the sides, so the card's corners come out round.
            const [u, v] = pts[Math.max(0, i - 1)];
            return [0.25, 0.5, 0.75, 1].map((q) => [
              lerp(u, x, q),
              lerp(v, y, q),
            ]);
          })
          .concat(
            Array.from({ length: 40 }, (_, i) => [-x0 + (x0 * i) / 20, hh]),
          )
          .map(onCard);
      g.beginPath();
      edge.forEach(([x, y]) => g.lineTo(x, y));
      g.closePath();
      g.lineJoin = "round";
      for (const [width, a] of [
        [0.3, 0.05],
        [0.2, 0.08],
        [0.11, 0.13],
        [0.05, 0.3],
        [0.018, 0.7],
      ]) {
        g.lineWidth = em * width;
        g.strokeStyle = `rgba(255,228,170,${a * (1 - cool)})`;
        g.stroke();
      }
    }
    for (const q of sparks) {
      q.age += dt;
      const f = q.age / q.life;
      if (f >= 1) continue;
      let { x, y } = q,
        r = em * 0.07;
      if (q.r) {
        const m = q.r * (1 - f * f),
          a = q.a + f * 1.1;
        x = Math.cos(a) * m;
        y = hh + Math.sin(a) * m;
        g.globalAlpha = Math.min(1, f * 4);
      } else {
        q.x += ((q.vx + Math.sin(q.age / 80 + q.ph) * em * 0.25) * dt) / 1000;
        q.y += (q.vy * dt) / 1000;
        g.globalAlpha = 1 - f;
        r *= 1.15 - f * 0.5;
      }
      g.drawImage((q.c ? tinted : spark).cv, x - r, y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    const s = easeOut(clamp(t / KINDLE, 0, 1)) * (1 - cool);
    if (s > 0) {
      g.save();
      g.translate(0, hh + em * 0.02);
      g.scale(s * (2 - flick), s * flick * (1 + 0.35 * Math.sin(Math.PI * p)));
      put(g, flame, 0, 0);
      g.restore();
    }
  };
  frame(born);
  const loop = (now) => {
    // Taken off the stage with its card, or burnt out.
    if (!cv.isConnected) return;
    if (now - born > KINDLE + FILL + 620) return cv.remove();
    frame(Math.max(now, last));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  // Warm air under it: the card lifts a little as it fills, and settles.
  card.animate(
    [
      { transform: "none", easing: "ease-in-out" },
      {
        transform: "translateY(-.09em) scale(1.045)",
        offset: 0.62,
        easing: "ease-in-out",
      },
      { transform: "none" },
    ],
    { delay: KINDLE * 0.7, duration: FILL + COOL * 0.6 },
  );
  return new Promise((r) => setTimeout(r, KINDLE + FILL + COOL * 0.75));
}

/* ---------- the celebration ---------- */

/** The corner radius of a result card's number. */
export const cornerOf = (card) => {
  const number = card?.querySelector(".winning-number");
  return number ? parseFloat(getComputedStyle(number).borderRadius) || 0 : 0;
};

const mixHex = (a, b, q) => {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(lerp(p(a, i), p(b, i), q))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};
// Lantern paper in a band colour.
const paperOf = (band) => [
  [
    mixHex(band, "#2a0c08", 0.32),
    mixHex(band, "#2a0c08", 0.1),
    mixHex(band, "#ffd890", 0.16),
    mixHex(band, "#ffe2a4", 0.42),
    mixHex(band, "#fff0c8", 0.72),
  ],
  mixHex(band, "#1c0806", 0.66),
  0,
];

/**
 * A burst of light from every card, and a flock of little lanterns let go around them that
 * rises off the stage. g draws in stage pixels (W x H); cards: { x, y, w, h, r }, the middle,
 * size and corner of each; bands: their colours; alive(): false once something else has the stage.
 */
export function lanternRelease({ g, W, H, cards, bands, alive, ms }) {
  const k = Math.min(devicePixelRatio || 1, 2),
    size = H * 0.085,
    papers = [...[...new Set(bands)].map(paperOf), PAPERS[1], PAPERS[0]],
    sprites = papers.map((p) => paintFar(size, k, p)),
    // The winners' own colours lead.
    own = sprites.slice(0, -2),
    glow = paintGlow(H * 0.012, "255,226,164", 1),
    L = Math.min(...cards.map((c) => c.x - c.w / 2)),
    R = Math.max(...cards.map((c) => c.x + c.w / 2)),
    T = Math.min(...cards.map((c) => c.y - c.h / 2)),
    B = Math.max(...cards.map((c) => c.y + c.h / 2)),
    X = (L + R) / 2,
    Y = (T + B) / 2;

  // Thrown out from behind the cards, then carried up.
  const flock = Array.from({ length: 24 }, (_, i) => {
    const a = -Math.PI * ((i + rnd(0.1, 0.9)) / 24) * 1.16 + Math.PI * 0.08,
      c = Math.cos(a),
      s = Math.sin(a),
      near = rnd(0.45, 1.15),
      // Where this direction leaves the block of cards.
      out =
        Math.min(
          (R - L) / 2 / Math.max(1e-3, Math.abs(c)),
          (B - T) / 2 / Math.max(1e-3, Math.abs(s)),
        ) -
        size * 0.4;
    return {
      spr: Math.random() < 0.6 ? pick(own) : pick(sprites),
      x: X + c * out,
      y: Y + s * out,
      dx: c * W * rnd(0.06, 0.34) * near,
      dy: s * H * rnd(0.04, 0.42) * near,
      rise: H * rnd(0.2, 0.36) * near,
      w: near,
      t0: rnd(0, 320),
      life: rnd(1300, 1660),
      ph: rnd(0, TAU),
    };
  });
  // More from below, all along the stage.
  for (let i = 0; i < 24; i++) {
    const near = rnd(0.5, 1.3);
    flock.push({
      spr: Math.random() < 0.6 ? pick(own) : pick(sprites),
      x: ((i + rnd(0.1, 0.9)) / 24) * W,
      y: H + size,
      dx: 0,
      dy: -H * rnd(0.05, 0.2),
      rise: H * rnd(0.5, 1.1) * near,
      w: near,
      full: true,
      t0: rnd(0, 480),
      life: rnd(1350, 1520),
      ph: rnd(0, TAU),
    });
  }
  flock.sort((a, b) => a.w - b.w);

  const embers = cards.flatMap((c, i) =>
    Array.from({ length: Math.round(130 / cards.length) }, (_, j) => {
      const side = Math.random() < c.w / (c.w + c.h),
        u = rnd(-0.5, 0.5),
        v = Math.random() < 0.5 ? -0.5 : 0.5,
        ex = (side ? u : v) * c.w,
        ey = (side ? v : u) * c.h,
        a = Math.atan2(ey * 1.6, ex) + rnd(-0.4, 0.4),
        d = H * rnd(0.05, 0.26);
      return {
        x: c.x + ex,
        y: c.y + ey,
        dx: Math.cos(a) * d * 1.3,
        dy: Math.sin(a) * d,
        rise: H * rnd(0.05, 0.2),
        r: H * rnd(0.004, 0.012),
        star: j % 6 === 0,
        c: j % 3 ? "#ffe9b8" : mixHex(bands[i], "#fff0cc", 0.5),
        life: rnd(800, 1700),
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

    /* a ring of light opens from the edge of every card */
    g.globalCompositeOperation = "lighter";
    const f = clamp(t / 620, 0, 1);
    if (f < 1)
      for (const c of cards) {
        const o = easeOut(f) * H * (cards.length > 1 ? 0.045 : 0.11);
        for (const [width, a] of [
          [0.075, 0.07],
          [0.05, 0.1],
          [0.028, 0.14],
          [0.012, 0.16],
        ]) {
          g.lineWidth = H * width * (1 - f * 0.6);
          g.strokeStyle = `rgba(255,226,166,${a * (1 - f) ** 1.4})`;
          g.beginPath();
          g.roundRect(
            c.x - c.w / 2 - o,
            c.y - c.h / 2 - o,
            c.w + o * 2,
            c.h + o * 2,
            c.r + o,
          );
          g.stroke();
        }
      }

    /* embers */
    for (const q of embers) {
      if (t > q.life) continue;
      const n = 1 - Math.exp(-t / 230),
        u = t / q.life,
        x = q.x + q.dx * n + Math.sin(t / 210 + q.ph) * H * 0.006,
        y = q.y + q.dy * n - q.rise * u * u;
      g.globalAlpha =
        (1 - u) * (0.65 + 0.35 * Math.sin(t / 60 + q.ph)) * Math.min(1, t / 60);
      if (q.star) {
        const s = q.r * 2.2;
        g.fillStyle = q.c;
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8,
            r = i % 2 ? s * 0.2 : s;
          g.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r);
        }
        g.fill();
      } else g.drawImage(glow.cv, x - q.r, y - q.r, q.r * 2, q.r * 2);
    }
    g.globalCompositeOperation = "source-over";

    /* the lanterns, which pass behind the cards */
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    for (const c of cards)
      g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
    g.clip("evenodd");
    for (const o of flock) {
      const a = t - o.t0;
      if (a < 0 || a > o.life) continue;
      const u = a / o.life,
        n = 1 - Math.exp(-a / 300),
        s = o.w * (o.full ? 1 : 0.25 + 0.75 * easeOut(clamp(a / 420, 0, 1))),
        r = (o.spr.w * s) / 2;
      g.save();
      g.globalAlpha = clamp(Math.min(a / 90, (o.life - a) / 420), 0, 1);
      g.translate(
        o.x + o.dx * n + Math.sin(a / 330 + o.ph) * size * 0.14,
        o.y + o.dy * n - o.rise * u ** 1.35,
      );
      g.rotate(Math.sin(a / 300 + o.ph) * 0.09);
      g.drawImage(o.spr.cv, -r, -r, r * 2, r * 2);
      g.restore();
    }
    g.restore();
    g.globalAlpha = 1;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
