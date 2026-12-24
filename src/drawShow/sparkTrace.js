// What follows the sparkler scenes (sparkWrite.js), single and group alike. The number leaves
// the wood still glowing and shedding sparks. For the colour step the fire comes back and
// draws the card round it in one stroke, burning in the band colour, which soaks in from the
// line until the card is whole. The celebration: burning stars, firs and hearts.
import { clamp, easeInOut, easeOut, rnd, sheet, TAU } from "./paintKit.js";
import {
  burnFigure,
  fadeBristles,
  glowLine,
  lineOf,
  softGlow,
  sparkShower,
} from "./sparkWrite.js";

const lerp = (a, b, q) => a + (b - a) * q;
const mix = (a, b, q) => {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(lerp(p(a, i), p(b, i), q))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};

/** A canvas over a card, pad wider on every side, drawn from the card's middle. */
function over(card, pad) {
  const w = card.offsetWidth,
    h = card.offsetHeight,
    { cv, g } = sheet(
      w + pad * 2,
      h + pad * 2,
      Math.min(devicePixelRatio || 1, 2),
    );
  cv.className = "spark-fire";
  cv.style.cssText = `position:absolute;z-index:3;pointer-events:none;left:${-pad}px;top:${-pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px`;
  g.translate(pad + w / 2, pad + h / 2);
  card.append(cv);
  return {
    cv,
    g,
    w,
    h,
    wipe: () =>
      g.clearRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2),
  };
}
// Runs draw(t, dt) every frame for ms, or until the card is cleared, then takes cv away.
function play(cv, ms, draw) {
  const t0 = performance.now();
  let last = t0;
  const on = (now) => {
    if (!cv.isConnected) return;
    if (now - t0 > ms) return cv.remove();
    draw(Math.max(0, now - t0), clamp(now - last, 0, 50));
    last = now;
    requestAnimationFrame(on);
  };
  requestAnimationFrame(on);
}

/* ---------- on the way to the card ---------- */

/** The number glows on its way and sparks fall off it. ms: how long it travels. */
export function shedSparks(card, number, ms) {
  card.querySelectorAll(".spark-fire").forEach((e) => e.remove());
  const em = parseFloat(getComputedStyle(number).fontSize),
    { cv, g, wipe } = over(card, em * 0.9),
    shower = sparkShower(em),
    half = number.offsetWidth / 2 - em * 0.4;
  let due = 0;
  play(cv, ms + 700, (t, dt) => {
    wipe();
    for (due += dt * 0.07 * (1 - clamp(t / ms, 0, 1)); due > 1; due--)
      shower.drop(rnd(-half, half), rnd(-0.3, 0.32) * em, 0.8);
    shower.step(g, dt);
  });
}

/** The scene's side of it: the wood stays a moment, then goes dark behind the number. */
export function leaveWood(host, ms) {
  host.querySelector(".sw-stage")?.sparkRig?.leave(ms);
  host.animate([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], {
    duration: ms * 0.95,
    easing: "ease-in-out",
    fill: "forwards",
  });
}

/* ---------- the colour step ---------- */

const RUN = 800, // once round the card
  SOAK = 460, // the colour goes in from the line
  BURN = 620, // the line burns out
  N = 160; // points round the card

/** N + 1 points round a w x h box with round corners, clockwise from the middle of its right side. */
function rim(w, h, r) {
  const sx = w / 2 - r,
    sy = h / 2 - r,
    c = (Math.PI / 2) * r,
    turn = (x, y, a) => (d) => [
      x + r * Math.cos(a + d / (r || 1)),
      y + r * Math.sin(a + d / (r || 1)),
    ],
    legs = [
      [sy, (d) => [w / 2, d]],
      [c, turn(sx, sy, 0)],
      [2 * sx, (d) => [sx - d, h / 2]],
      [c, turn(-sx, sy, Math.PI / 2)],
      [2 * sy, (d) => [-w / 2, sy - d]],
      [c, turn(-sx, -sy, Math.PI)],
      [2 * sx, (d) => [-sx + d, -h / 2]],
      [c, turn(sx, -sy, Math.PI * 1.5)],
      [sy, (d) => [w / 2, -sy + d]],
    ],
    total = legs.reduce((s, [l]) => s + l, 0);
  return Array.from({ length: N + 1 }, (_, i) => {
    let d = (i / N) * total,
      j = 0;
    while (j < legs.length - 1 && d > legs[j][0]) d -= legs[j++][0];
    return legs[j][1](d);
  });
}

/**
 * Forms the card: number is its bare number, layer the card in its band colour. Resolves once
 * the colour covers the whole card; the last sparks burn out on their own.
 */
export function traceCard(card, number, layer, band) {
  card.querySelectorAll(".spark-fire").forEach((e) => e.remove());
  const cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize),
    { cv, g, w, h, wipe } = over(card, em * 0.95),
    pts = rim(w, h, Math.min(parseFloat(cs.borderRadius) || 0, h / 2)),
    pale = mix(band, "#fff4dc", 0.55),
    // Gold as it starts, then a sparkler that burns in the band colour.
    gold = sparkShower(em * 0.8),
    tint = sparkShower(em * 0.8, ["#fff8ea", pale, mix(band, "#fff4dc", 0.15)]),
    core = Math.max(0, w / 2 - h / 2),
    wave = pts.map(
      (_, i) =>
        Math.sin((i / N) * TAU * 9) * 0.6 +
        Math.sin((i / N) * TAU * 16 + 1) * 0.4,
    );
  layer.style.clipPath = "circle(0)";
  // When the fire passes each point.
  const pass = pts.map((_, i) => {
    let a = 0,
      b = 1;
    for (let j = 0; j < 22; j++) {
      const m = (a + b) / 2;
      if (pace(m) < i / N) a = m;
      else b = m;
    }
    return a * RUN;
  });
  let px = pts[0][0],
    py = pts[0][1],
    whole = false;
  gold.pop(px, py, 30);
  play(cv, RUN + SOAK + BURN + 200, (t, dt) => {
    wipe();
    const f = clamp(t / RUN, 0, 1),
      head = pace(f) * N,
      i = Math.min(N, Math.floor(head)),
      b = pts[Math.min(N, i + 1)],
      x = lerp(pts[i][0], b[0], head - i),
      y = lerp(pts[i][1], b[1], head - i);

    /* the colour: a border behind the fire, which closes in once the line has */
    const shut = clamp((t - RUN + 60) / (SOAK + 30), 0, 1) ** 2;
    const front = [];
    for (let j = 0; j <= i; j++) {
      const seep =
          easeOut(clamp((t - pass[j]) / 420, 0, 1)) * Math.min(1, 0.1 + j / 9),
        deep = lerp(
          seep * (0.3 + 0.07 * wave[j] * Math.cos(t / 130 + j * 0.05)),
          1,
          shut,
        ),
        [X, Y] = pts[j];
      front.push([
        lerp(X, clamp(X, -core, core), deep),
        lerp(Y, 0, deep),
        seep,
      ]);
    }
    if (!whole) {
      if (t >= RUN + SOAK) {
        whole = true;
        layer.style.clipPath = "none";
      } else if (front.length > 1)
        layer.style.clipPath = `polygon(${[
          ...pts.slice(0, i + 1),
          ...(f < 1 ? [[x, y]] : []),
          ...front.toReversed(),
        ]
          .map(
            ([X, Y]) =>
              `${(X + w / 2).toFixed(1)}px ${(Y + h / 2).toFixed(1)}px`,
          )
          .join(",")})`;
    }

    g.globalCompositeOperation = "lighter";
    g.lineCap = g.lineJoin = "round";
    // The edge of the colour as it soaks in.
    for (let j = 0; j < front.length - 1; j += 8) {
      const lit = Math.min(1, front[j][2] * 3) * (1 - shut);
      if (lit <= 0) continue;
      g.beginPath();
      front.slice(j, j + 9).forEach(([X, Y]) => g.lineTo(X, Y));
      g.strokeStyle = pale;
      for (const [s, a] of [
        [0.11, 0.1],
        [0.035, 0.3],
      ]) {
        g.lineWidth = em * s;
        g.globalAlpha = a * lit;
        g.stroke();
      }
    }
    // The line the fire has drawn, cooling from white.
    g.lineCap = "butt";
    for (let j = 0; j < i; j += 5) {
      const old = clamp((t - pass[j]) / (SOAK + BURN), 0, 1);
      if (old >= 1) continue;
      g.beginPath();
      for (let m = j; m <= Math.min(i, j + 5); m++)
        g.lineTo(pts[m][0], pts[m][1]);
      if (j + 5 >= i && f < 1) g.lineTo(x, y);
      for (const [s, a, c] of [
        [0.2, 0.09, old < 0.25 ? "#ff9a3c" : pale],
        [0.09, 0.24, old < 0.25 ? "#ffb45e" : pale],
        [0.03, 0.95, old < 0.4 ? "#fff8ea" : pale],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = em * s * (1 - old * 0.5);
        g.globalAlpha = a * (1 - old) ** 1.3;
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";

    /* the fire */
    if (f < 1) {
      (f < 0.22 ? gold : tint).burn(x, y, px, py, dt, 1.25);
      px = x;
      py = y;
    } else if (!cv.closed) {
      // The line meets its own beginning.
      cv.closed = true;
      tint.pop(x, y, 44);
      card.animate(
        [
          { transform: "none", easing: "ease-out" },
          { transform: "scale(1.035)", offset: 0.4, easing: "ease-in-out" },
          { transform: "none" },
        ],
        { duration: SOAK },
      );
    }
    gold.step(g, dt);
    tint.step(g, dt);
    if (f < 1) tint.fire(g, x, y, 0.95);
  });
  return new Promise((r) => setTimeout(r, RUN + SOAK + 60));
}
// How far round the fire is: away gently, at speed, and slower to meet the start.
const pace = (f) => lerp(f, f * f * (3 - 2 * f), 0.7);

/* ---------- the celebration ---------- */

// One-stroke shapes in a 100 x 100 box.
const SHAPES = [
  "M50 3 L61.8 36.8 L97.6 37.5 L69 59.2 L79.4 93.5 L50 73 L20.6 93.5 L31 59.2 L2.4 37.5 L38.2 36.8 Z",
  "M50 2 L72 32 L62 32 L84 60 L71 60 L95 88 L56 88 L56 99 L44 99 L44 88 L5 88 L29 60 L16 60 L38 32 L28 32 Z",
  "M50 92 C18 68 4 50 4 31 C4 15 15 6 27 6 C38 6 46 13 50 23 C54 13 62 6 73 6 C85 6 96 15 96 31 C96 50 82 68 50 92 Z",
];

/**
 * Stars, firs and hearts catch fire round the cards, one after another, as the number did, and
 * sparks fly from the edges of the cards. g draws in stage pixels (W x H); cards: { x, y, w, h, r },
 * the middle, size and corner of each; bands: their colours; alive(): false once something else
 * has the stage.
 */
export function sparklerCheer({ g, W, H, cards, bands, alive, ms }) {
  const u = H * 0.2,
    colors = [...new Set(bands)],
    count = Math.max(6, Math.round((W / H) * 5)),
    // Gold ones, and some that burn in each winner's colour.
    tints = [
      { shower: sparkShower(u) },
      ...colors.map((c) => {
        const pale = mix(c, "#fff4dc", 0.5),
          cols = ["#fff8ea", pale, mix(c, "#fff4dc", 0.12)];
        return {
          shower: sparkShower(u, cols),
          cols,
          line: [c, c, cols[2], cols[2], pale, "#fffaf0"],
        };
      }),
    ],
    hair = sheet(W, H, 1);

  // Each stands in the open, as far as it can from the cards and from the others.
  const shapes = [];
  for (let i = 0; i < count; i++) {
    const r = H * rnd(0.065, 0.1);
    let best = null,
      room = 0;
    for (let j = 0; j < 60; j++) {
      const x = rnd(r * 1.3, W - r * 1.3),
        y = rnd(r * 1.4, H - r * 1.4),
        free = Math.min(
          ...cards.map(
            (c) =>
              Math.max(
                Math.abs(c.x - x) - c.w / 2,
                Math.abs(c.y - y) - c.h / 2,
              ) - r,
          ),
          ...shapes.map((s) => (Math.hypot(s.x - x, s.y - y) - (r + s.r) * 1.25) * 0.6),
        );
      if (free > room) [best, room] = [{ x, y }, free];
    }
    if (!best) continue;
    const a = rnd(-0.2, 0.2) * (i % SHAPES.length === 1 ? 0.3 : 1),
      f = lineOf(SHAPES[i % SHAPES.length], (x, y) => {
        const X = ((x - 50) / 50) * r,
          Y = ((y - 50) / 50) * r;
        return [
          best.x + X * Math.cos(a) - Y * Math.sin(a),
          best.y + X * Math.sin(a) + Y * Math.cos(a),
        ];
      });
    f.a = (i / count) * ms * 0.42 + rnd(0, 60);
    f.b = f.a + 340;
    f.seed = rnd(0.2, 0.8);
    shapes.push({ ...best, r, f, tint: tints[i % tints.length] });
  }
  const spray = sparkShower(u),
    flare = softGlow(H * 0.3, "255,206,130", 0.4),
    t0 = performance.now();
  for (const c of cards)
    for (let i = 0; i < 110 / cards.length; i++) {
      const side = Math.random() < c.w / (c.w + c.h),
        a = rnd(-0.5, 0.5),
        b = Math.random() < 0.5 ? -0.5 : 0.5;
      spray.drop(c.x + (side ? a : b) * c.w, c.y + (side ? b : a) * c.h, 3.4);
    }
  let last = t0;
  const step = (now) => {
    if (!alive()) return;
    const t = now - t0,
      dt = clamp(now - last, 0, 50);
    last = now;
    g.clearRect(0, 0, W, H);
    if (t >= ms) return;
    const out = clamp((ms - t) / 420, 0, 1);
    // All of it passes behind the cards.
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    for (const c of cards)
      g.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.r);
    g.clip("evenodd");
    fadeBristles(hair.g, W, H, dt);
    for (const { x, y, r, f, tint } of shapes) {
      const size = r * 1.1,
        lit = burnFigure(f, t, dt, {
          g,
          hair: hair.g,
          shower: tint.shower,
          size,
          heat: out,
          cols: tint.cols,
        });
      if (!lit) continue;
      const wide = r * 2.4;
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.3 * out * (lit[1] - lit[0]);
      g.drawImage(flare.cv, x - wide, y - wide, wide * 2, wide * 2);
      glowLine(g, f, ...lit, {
        size,
        alpha: out * rnd(0.86, 1),
        cols: tint.line,
      });
    }
    g.globalAlpha = out;
    g.globalCompositeOperation = "lighter";
    g.drawImage(hair.cv, 0, 0, W, H);
    tints.forEach((s) => s.shower.step(g, dt));
    spray.step(g, dt);
    g.restore();
    g.globalAlpha = 1;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
