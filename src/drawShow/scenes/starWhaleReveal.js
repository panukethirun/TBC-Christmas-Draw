// After the whale of stars (starWhale.js): the number, still made of star dust, comes down to the
// middle while the whale moves a little aside and the sky behind the number grows dark. For the
// colour a calf swims across it from the right to the left, and the wave it draws behind it is
// the band colour, which stays as the card. In the celebration the whale blows star dust of that
// colour, the shoal swims round the card, the calves leap, and stars burst beside it. The night
// stays, quieter, until the next draw.
import { clamp, easeOut, pick, rnd, TAU } from "../paintKit.js";
import { lerp, smooth, span } from "./kit.js";
import { frostDust } from "./lumiIce.js";
import { behindCards, cardPath, field, frames, plateFace, plateInk, plateOf, settle, stepBack, tone, travel } from "./revealKit.js";
import { QUIET, starFigures } from "./starWhale.js";
import { spark } from "./starWhaleArt.js";
import { ASIDE, lastShow, MID, newShow } from "./starWhaleShow.js";

const stageOf = (card) => card.closest(".draw-display")?.querySelector(".fx-run"),
  showOn = (card) => {
    const e = stageOf(card);
    return e && lastShow(e.clientWidth, e.clientHeight);
  };

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv,
    f = field(card, number, { pad: 0.9, front: true }),
    stars = starFigures(number, f.k),
    dust = frostDust(f.em * 3.4);
  if (rv) rv.go = true;
  const t0 = performance.now(),
    draw = (o = 1) => stars.draw(f.g, performance.now() - t0, o);
  // The colour step lets go of it.
  f.cv.stars = { draw, wipe: f.wipe };
  draw();
  travel(o, { peak: 1.12, up: 0.05 });
  // It goes on glittering until then, and leaves some dust on its way.
  frames(f.cv, ms + 700, (t, dt) => {
    if (f.cv.stars.taken) return;
    f.wipe();
    draw();
    if (t < ms && Math.random() < dt / 12) {
      const [x, y] = pick(stars.rim) ?? [0, 0];
      dust.add(x, y, { v: 0.1, s: 1.3, c: pick(["#ffffff", "#bcd4ff"]) });
    }
    dust.step(f.g, dt, -0.3);
  });
}

/** The colour "r,g,b" as light: as bright as it gets. */
export function light(hex) {
  const n = parseInt(hex.slice(1), 16),
    c = [n >> 16, (n >> 8) & 255, n & 255],
    top = Math.max(...c, 40);
  return c.map((v) => Math.round((v / top) * 255)).join();
}

const SWIM = [120, 1060], // the calf crosses the card
  END = 1300;
async function color({ card, number, layer, band: hex }) {
  layer.style.opacity = 0;
  const band = plateInk(card, hex),
    old = [...card.querySelectorAll("canvas.cx")].find((e) => e.stars),
    f = field(card, number, { pad: 1.7 }),
    top = field(card, number, { pad: 1.7, front: true }),
    { g, em } = f,
    { w, h, r: corner } = plateOf(f),
    face = await plateFace(card, f.w, f.k, band),
    dust = frostDust(em * 3.4),
    calf = showOn(card)?.calf(),
    z = (f.w * 0.5) / 1480,
    glow = light(band);
  if (old) old.stars.taken = true;
  // The dust along the edge of the wave: [where on it, how far behind, size, colour].
  const foam = Array.from({ length: 190 }, () => [rnd(-0.5, 0.5), rnd(0, 1) ** 2, rnd(0.006, 0.017) * em, pick(["255,255,255", glow, glow]), rnd(0, TAU)]);
  stepBack(number, old, 360, 600);
  let shown;
  await frames(f.cv, END, (t, dt) => {
    f.wipe();
    top.wipe();
    const q = span(t, ...SWIM),
      e = lerp(q, smooth(q), 0.6),
      // The calf from beyond the right edge to beyond the left one; the wave is behind its head.
      nose = lerp(w * 0.62, -w * 1.02, e),
      front = nose + w * 0.3,
      wave = (y) => front + w * 0.055 * Math.sin((y / h) * 5.2 + t / 120) + w * 0.12 * (Math.abs(y / h) * 2) ** 2,
      calm = smooth(span(t, SWIM[1] - 160, SWIM[1] + 120)),
      dive = Math.sin(e * Math.PI * 1.6 + 0.3) * h * 0.13;
    if (q > 0) {
      g.save();
      cardPath(g, w, h, corner);
      g.clip();
      // Three waves, one after the other, the last one the colour itself. Behind it is the
      // night of the plate, and what stays of the colour is the ring.
      for (const [d, c, o] of [[-0.1, tone(band, 0.55), 0.35], [-0.045, tone(band, 0.28), 0.75], [0, band, 1], [0.24, null, 1]]) {
        g.globalAlpha = o;
        g.beginPath();
        g.moveTo(w, -h);
        for (let i = 0; i <= 26; i++) {
          const y = lerp(-h / 2, h / 2, i / 26);
          g.lineTo(wave(y) + d * w, y);
        }
        g.lineTo(w, h);
        g.closePath();
        if (c) {
          g.fillStyle = c;
          g.fill();
        } else {
          g.clip();
          face(g);
        }
      }
      g.restore();
      // Whole now, with its shadow.
      if (calm > 0) {
        g.save();
        g.globalAlpha = calm;
        face(g);
        g.restore();
      }
      // Star dust on the crest.
      g.save();
      g.globalCompositeOperation = "lighter";
      for (const [y, back, r, c, a] of foam) {
        const X = wave(y * h) - w * 0.03 + back * w * 0.24,
          o = (1 - calm) * (1 - back) * (0.7 + 0.3 * Math.sin(t / 60 + a));
        if (o <= 0 || Math.abs(X) > w / 2 + em * 0.6) continue;
        g.globalAlpha = o;
        spark(g, X, y * h * 1.06, r, c, r > 0.0155 * em);
      }
      g.restore();
      // Its edge lights up when it is whole.
      const edge = Math.sin(Math.PI * span(t, SWIM[1] - 260, END));
      if (edge > 0) {
        g.save();
        g.globalCompositeOperation = "lighter";
        g.strokeStyle = tone(band, 0.6, 0.8 * edge);
        g.lineWidth = em * 0.03 * edge;
        cardPath(g, w, h, corner);
        g.stroke();
        g.restore();
      }
      if (Math.random() < dt / 9 && q < 1 && Math.abs(front) < w / 2)
        for (const m of [-1, 1]) dust.add(front, (m * h) / 2, { v: 0.12, s: 1.5, vy: m * em * rnd(0.3, 1), vx: em * rnd(0, 0.8), c: pick(["#ffffff", tone(band, 0.4)]) });
    }
    // The calf swims in front of the card but behind the number.
    if (calf && q > 0 && q < 1) {
      g.save();
      g.globalAlpha = span(q, 0, 0.1) * (1 - span(q, 0.9, 1));
      g.translate(nose, dive - h * 0.1);
      g.scale(z, z);
      g.translate(-102, -300);
      calf.draw(g, t / 330 + 1, { size: 1.5, flap: 1.6 });
      g.restore();
    }
    if (old) {
      old.stars.wipe();
      old.stars.draw(1 - smooth(span(t, SWIM[1] - 60, END - 60)));
    }
    dust.step(top.g, dt, 0.2);
    if (!shown && t > SWIM[1] + 60) shown = settle(layer, 200);
  });
  f.cv.remove();
  top.cv.remove();
  old?.remove();
  await shown;
}

/* ---------- the celebration, which stays ---------- */

const LOUD = 9, // seconds in which it is at its height
  CALM_MS = 32; // after that every other frame will do
function cheer(o) {
  const { g, W, H, cards, bands, alive, settled } = o,
    k = Math.min(devicePixelRatio || 1, Math.max(1, 1920 / W)),
    // The very night the number came out of, if it is still behind the card.
    left = lastShow(W, H),
    goesOn = !!left?.root?.isConnected,
    show = left ?? newShow(W, H, k),
    root = show.root,
    t0 = show.t,
    tints = [...new Set(bands)].map(light),
    view = { x: MID[0], y: MID[1], zoom: 1 },
    x0 = Math.min(...cards.map((c) => c.x - c.w / 2)),
    x1 = Math.max(...cards.map((c) => c.x + c.w / 2)),
    y0 = Math.min(...cards.map((c) => c.y - c.h / 2)),
    y1 = Math.max(...cards.map((c) => c.y + c.h / 2)),
    ring = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  let bits = [],
    next = 0.15,
    nth = 0,
    start,
    last = 0;
  if (!goesOn) g.canvas.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "ease-out" });
  /** A star that bursts beside the card. */
  const burst = (loud) => {
    const i = nth++,
      m = i % 2 ? 1 : -1,
      room = (W - ring.w) / 2,
      x = W / 2 + m * (ring.w / 2 + room * rnd(0.12, 0.85)),
      y = H * rnd(0.1, 0.62),
      c = tints[i % tints.length],
      n = loud ? 130 : 80,
      R = H * rnd(0.34, 0.56) * (loud ? 1 : 0.8);
    bits.push({ x, y, vx: 0, vy: 0, age: 0, life: 0.5, r: H * 0.016, c: "255,255,255", glint: true });
    for (let j = 0; j < n; j++) {
      // Five points, like the star on a tree.
      const a = (j / n) * TAU - TAU / 4,
        point = 0.52 + 0.48 * Math.abs(Math.cos(((a + TAU / 4) * 5) / 2)) ** 2.2,
        v = R * point * (j % 3 ? 1 : 0.62);
      bits.push({ x, y, vx: Math.cos(a) * v * 2.1, vy: Math.sin(a) * v * 2.1, age: 0, life: rnd(1.2, 2.1), r: H * rnd(0.0022, 0.0046), c: j % 4 ? c : "255,255,255", glint: j % 9 === 0 });
    }
  };
  const step = (now) => {
    const t = (now - start) / 1000 + (settled ? LOUD : 0),
      dt = clamp((now - last) / 1000, 0, 0.05),
      loud = t < LOUD,
      height = 1 - smooth(span(t, LOUD - 1.5, LOUD + 1.5));
    last = now;
    if (t >= next) {
      burst(loud);
      next = t + (loud ? rnd(0.4, 0.62) : rnd(2.4, 4));
    }
    show.draw(t0 + (now - start) / 1000, view, {
      at: ASIDE,
      size: 1 + 0.3 * height,
      flap: 1 + 0.8 * height,
      quiet: goesOn ? QUIET * (1 - smooth(span(t, 0, 0.7))) : 0,
      quietAt: [ring.x, ring.y],
      colour: smooth(span(t, 0, 0.9)) * (0.72 + 0.28 * height),
      ring: { ...ring, q: easeOut(span(t, 0.1, 1.5)) },
      wild: smooth(span(t, 0.2, 1.6)) * smooth(1 - span(t, LOUD + 1, LOUD + 4)),
    });
    g.clearRect(0, 0, W, H);
    g.save();
    behindCards(g, W, H, cards.map(plateOf));
    g.drawImage(show.cv, 0, 0, W, H);
    bits = bits.filter((b) => (b.age += dt) < b.life);
    for (const b of bits) {
      const drag = Math.exp(-2.4 * dt),
        q = b.age / b.life;
      b.vx *= drag;
      b.vy = b.vy * drag + H * 0.075 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      g.globalAlpha = Math.min(1, (1 - q) * 1.8) * (0.72 + 0.28 * Math.sin(b.age * 22 + b.r * 900));
      spark(g, b.x, b.y, b.r * (b.glint ? 1.25 : 1), b.c, b.glint);
    }
    g.restore();
  };
  // It has no end: it is taken off with the next draw, or when the stage is left.
  let opened = false;
  const frame = (now) => {
    if (!alive() || !g.canvas.isConnected) return;
    requestAnimationFrame(frame);
    if (start === undefined) start = last = now;
    if (opened && now - start > LOUD * 1000 + 2500 && now - last < CALM_MS - 4) return;
    step(now);
    if (!opened) {
      opened = true;
      // This canvas shows it all now.
      root?.remove();
      show.root = null;
    }
  };
  const ready = () => {
    show.tint(tints);
    requestAnimationFrame(frame);
  };
  if (show.ready) ready();
  else show.paint().then(ready);
}

/**
 * stays: the night is left standing behind the number and its colour, and the celebration goes
 * on until the next draw; o.settled starts it as it is later on, for a stage of another size.
 */
export const reveal = { carry, exit() {}, color, cheer, stays: true, gap: 180 };
