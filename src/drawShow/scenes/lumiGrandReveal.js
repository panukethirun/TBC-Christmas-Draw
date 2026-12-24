// After the grand draw (lumiGrand.js): the figures of ice come to the centre as in the shorter
// scene. For the colour a great flake of light opens behind them in the band colour, splinters of
// that colour fly in from all over the stage and lock together into the card. The land has stayed
// behind them in the dark. In the celebration it lights up again: we draw back, the spires make
// room for the card, Lumi comes, small, and flakes of ice go off under the northern light. That
// picture stays, quieter, until the next draw.
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  pick,
  rnd,
  sheet,
  TAU,
} from "../paintKit.js";
import { easeBack, lerp, poly, putAt, smooth, span } from "./kit.js";
import { hexOf } from "./jarReveal.js";
import {
  DIM,
  iceFireworks,
  lastSet,
  lights,
  newSet,
  onIce,
  pillar,
  scaled,
} from "./lumiGrand.js";
import { faded, frostDust, iceFlake, ribbonOfLight } from "./lumiIce.js";
import { PALACE, sigil } from "./lumiPalace.js";
import { HORIZON } from "./lumiPlain.js";
import { lumi } from "./lumiPuppet.js";
import { reveal as shorter } from "./lumiReveal.js";
import { behindCards, cardPath, field, frames, settle, tone } from "./revealKit.js";

/** A picture in one colour, its light and dark kept. */
function tinted(p, color) {
  const g = p.g ?? p.cv.getContext("2d");
  g.save();
  g.resetTransform();
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = 0.62;
  g.fillStyle = color;
  g.fillRect(0, 0, p.cv.width, p.cv.height);
  g.restore();
  return p;
}

const FLY = [60, 900], // the splinters come in
  FLAT = [960, 1240], // and close into a smooth card
  END = 1380;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.ice),
    f = field(card, number, { pad: 3 }),
    top = field(card, number, { pad: 1.3, front: true }),
    { g, w, h, em, corner } = f,
    dust = frostDust(em * 3.4),
    R = Math.max(w * 0.62, h * 0.95),
    wheel = tinted(sigil(R, f.k), tone(band, 0.35)),
    shine = paintGlow(R, "255,255,255", 1);
  // The card in pieces: a bent net of triangles, each its own shade.
  const nx = 10,
    ny = 5,
    knot = Array.from({ length: ny + 1 }, (_, j) =>
      Array.from({ length: nx + 1 }, (_, i) => [
        (i / nx - 0.5) * w + (i > 0 && i < nx ? rnd(-0.32, 0.32) * (w / nx) : 0),
        (j / ny - 0.5) * h + (j > 0 && j < ny ? rnd(-0.32, 0.32) * (h / ny) : 0),
      ]),
    ),
    bits = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const [a, b, c, d] = [knot[j][i], knot[j][i + 1], knot[j + 1][i + 1], knot[j + 1][i]];
      for (const p of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
        const x = (p[0][0] + p[1][0] + p[2][0]) / 3,
          y = (p[0][1] + p[1][1] + p[2][1]) / 3;
        bits.push({
          p: p.map(([X, Y]) => [X - x, Y - y]),
          x,
          y,
          a: Math.atan2(y * 1.6, x) + rnd(-0.3, 0.3),
          far: rnd(2.2, 3.4) * em + Math.hypot(x, y),
          spin: rnd(-1, 1) * 5,
          col: tone(band, rnd(-0.2, 0.34)),
          // The middle first, then outwards.
          at: lerp(...FLY, 0.5 * (Math.hypot(x / w, (y / h) * 0.7) / 0.62) + rnd(0, 0.12)),
        });
      }
    }
  let shown;
  await frames(f.cv, END, (t, dt) => {
    f.wipe();
    top.wipe();
    // All in place: from here on it has the round corners of the card.
    const flat = smooth(span(t, ...FLAT)),
      open = easeBack(span(t, 0, 420)),
      out = 1 - span(t, FLAT[0] - 60, FLAT[1]);
    g.save();
    g.globalCompositeOperation = "lighter";
    putAt(g, wheel, 0, 0, { a: t / 700, sx: open * (1 + 0.25 * (1 - out)), o: out });
    putAt(g, wheel, 0, 0, { a: -t / 900, sx: open * 0.72, o: 0.6 * out });
    g.restore();
    g.save();
    if (flat) {
      cardPath(g, w, h, corner);
      g.clip();
    }
    for (const b of bits) {
      const u = span(t, b.at, b.at + 420);
      if (!u) continue;
      const q = 1 - easeInOut(u),
        // In on a curve, the way the flake turns.
        a = b.a - q * 1.5,
        r = b.far * q,
        z = lerp(0.65, 1.04, 1 - q),
        c = Math.cos(b.spin * q) * z,
        s = Math.sin(b.spin * q) * z,
        X = b.x * (1 - q) + Math.cos(a) * r,
        Y = b.y * (1 - q) + Math.sin(a) * r * 0.8;
      const path = () => poly(g, b.p.map(([x, y]) => [X + x * c - y * s, Y + x * s + y * c]));
      g.globalAlpha = Math.min(1, u * 4);
      path();
      g.fillStyle = b.col;
      g.fill();
      const glint = u < 1 ? 0.25 : 0.8 * (1 - span(t, b.at + 420, b.at + 620));
      if (glint > 0) {
        g.fillStyle = `rgba(255,255,255,${glint})`;
        g.fill();
      }
      if (flat < 1) {
        g.strokeStyle = `rgba(255,255,255,${0.45 * (1 - flat)})`;
        g.lineWidth = em * 0.009;
        g.stroke();
      }
      if (u >= 1 && !b.hit) {
        b.hit = true;
        dust.add(b.x, b.y, { v: 0.4, s: 1.7 });
      }
    }
    g.restore();
    if (flat) {
      g.save();
      g.globalAlpha = flat;
      g.shadowColor = "rgba(6,31,26,.42)";
      g.shadowBlur = em * 0.16 * f.k;
      g.shadowOffsetY = em * 0.06 * f.k;
      cardPath(g, w, h, corner);
      g.fillStyle = band;
      g.fill();
      g.restore();
    }
    // One flash as the last ones lock, inside the card.
    const flash = Math.sin(Math.PI * span(t, FLAT[0] - 90, FLAT[1]));
    if (flash > 0) {
      g.save();
      cardPath(g, w, h, corner);
      g.clip();
      putAt(g, shine, 0, 0, { sx: 1.4, o: 0.55 * flash });
      g.restore();
    }
    // The ice of the figures thaws into the card's own.
    if (old) {
      old.ice.wipe();
      old.ice.draw(1 - smooth(span(t, FLAT[0], END - 40)));
    }
    dust.step(top.g, dt, 0.3);
    if (!shown && t > FLAT[1] - 120) shown = settle(layer, 200);
  });
  f.cv.remove();
  top.cv.remove();
  old?.remove();
  await shown;
}

/* ---------- the celebration, which stays ---------- */

const MOVE = [0, 1500], // we draw back, and the spires make room for the card
  LOUD = 5200, // after this only a flake goes off now and then
  CALM_MS = 32; // and then every other frame will do
function cheer(o) {
  const { g, W, H, cards, bands, alive, settled } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    // The very picture the number came out of, if it is still behind the card.
    props = lastSet(W, H) ?? newSet(W, H, k),
    { land, palace, Z, root } = props,
    goesOn = !!root?.isConnected,
    t0 = goesOn ? props.t : 0,
    sky = (props.sky ??= props.makeSky()),
    left = Math.min(...cards.map((c) => c.x - c.w / 2)),
    CX = W / 2,
    HOR = H * HORIZON,
    // Drawn back: up to the flake on top, and to the edges of the picture.
    small = Math.min((W * 1.12) / PALACE.wide, (H * 0.93) / PALACE.tall) / Z,
    tall = Math.min(H * 0.36, Math.max(H * 0.34, left) * 0.9),
    her = lumi(tall),
    // Clear of the label of the round in the corner, and of the card.
    X = Math.max(Math.min(left * 0.5, W * 0.24), W * 0.135 + tall * 0.28),
    Y = H * 0.968,
    // The card hides the middle: the spires stand clear of it, on both sides.
    clear = Math.max(...cards.map((c) => Math.abs(c.x - CX) + c.w / 2)) / (Z * small) + 45,
    dust = frostDust(H),
    shine = paintGlow(H * 0.12, "170,225,255", 1),
    cols = ["#ffffff", "#9fe2ff", "#b7a8ff", ...bands.map((b) => hexOf(tone(b, 0.35)))],
    kinds = [0.07, 0.048, 0.032, 0.022].map((r) => iceFlake(r * H, k, 0.3)),
    bang = () => iceFlake(H * 0.18, k, 0.35),
    unit = scaled(bang(), 1 / (H * 0.18)),
    dyed = scaled(tinted(bang(), tone(bands[0], 0.3)), 1 / (H * 0.18));
  // One round in the sky after another, at both sides of the palace and over it.
  const list = [],
    bangs = iceFireworks(list, [unit, unit, dyed]);
  let nextBang = settled ? 0 : 700,
    count = 0;
  const load = (t) => {
    if (t < nextBang) return;
    const i = count++,
      m = i % 2 ? 1 : -1;
    list.push([
      t,
      CX + m * W * [0.33, 0.42, 0.22, 0.38][i % 4] + rnd(-0.03, 0.03) * W,
      H * [0.2, 0.36, 0.12, 0.27][(i >> 1) % 4] + rnd(-0.03, 0.03) * H,
      H * rnd(0.12, 0.2),
    ]);
    nextBang = t + (t < LOUD && !settled ? 170 : rnd(1300, 2400));
  };
  const flakes = Array.from({ length: 56 }, (_, i) => {
    const c = pick(cards),
      a = rnd(0, TAU),
      v = settled ? 0 : H * rnd(0.6, 2);
    return {
      s: kinds[i < 6 ? 0 : i < 18 ? 1 : i < 36 ? 2 : 3],
      x: settled ? rnd(0, W) : c.x + Math.cos(a) * c.w * 0.4,
      y: settled ? rnd(0, H) : c.y + Math.sin(a) * c.h * 0.4,
      vx: Math.cos(a) * v * 1.35,
      vy: Math.sin(a) * v * 0.95,
      a: rnd(0, TAU),
      va: rnd(-2.4, 2.4),
      ph: rnd(0, TAU),
    };
  });
  // The light winds round her from her feet to her shoulders, never over her face.
  const way = (s) => {
    const a = -0.9 + s * TAU * 2.4,
      r = tall * (0.36 - 0.1 * Math.abs(s - 0.4));
    return [
      X + Math.cos(a) * r,
      Y - tall * (0.05 + s * 0.68) + Math.sin(a) * r * 0.26,
      Math.sin(a) > 0 ? 1 : 0,
    ];
  };
  /** The palace as far drawn back as q (0 to 1) says. */
  const stand = (g, q, T) => {
    const s = lerp(1, small, q),
      base = lerp(H * 0.885, H * 0.95, q),
      apart = (x) =>
        lerp(x, Math.sign(x) * (clear + (Math.abs(x) - 205) * 0.75), q);
    g.save();
    g.translate(CX, base);
    g.scale(s, s);
    onIce(g, palace, 1, { t: T, apart });
    palace.draw(g, 0, 0, 1, { t: T, star: 0, apart });
    g.restore();
  };
  let still = null, // the palace in one picture, once it no longer moves
    first = true;
  if (!goesOn && !settled)
    g.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });

  const step = (t, dt) => {
    const sec = dt / 1000,
      T = t0 + t,
      q = settled ? 1 : easeInOut(span(t, ...MOVE)),
      lz = 1.07;
    g.save();
    behindCards(g, W, H, cards);
    putAt(g, land, CX - W * 0.5 * lz, HOR - HOR * lz, { sx: lz });
    lights(g, sky, W, H, T, 1.05 + 0.1 * Math.sin(t / 1700), 1.12);
    const s = lerp(1, small, q),
      base = lerp(H * 0.885, H * 0.95, q),
      top = base - palace.top * s;
    pillar(g, H, CX, top, H * 0.05 * s * (1 + 0.12 * Math.sin(T / 70)), lerp(0.41, 0.8, q));
    load(t);
    bangs(
      g,
      t,
      (x, y, s) => {
        for (let i = 0; i < 18; i++)
          dust.add(x, y, { v: (s / H) * 3.2, s: 1.4, life: 900, c: pick(cols) });
      },
      { tint: (i) => cols[1 + (i % (cols.length - 1))] },
    );
    if (q === 1) {
      if (!still) {
        still = sheet(W, H, k);
        stand(still.g, 1, T);
      }
      g.drawImage(still.cv, 0, 0, W, H);
    } else stand(g, q, T);
    g.save();
    g.translate(CX, base);
    g.scale(s, s);
    palace.flake(g, 0, 0, 1, T);
    g.restore();
    g.save();
    g.globalCompositeOperation = "lighter";
    putAt(g, shine, CX, top, { sx: 1.7 + 0.25 * Math.sin(T / 260), o: 0.6 });
    g.restore();
    // The night lifts from it.
    const dark = settled || !goesOn ? 0 : DIM * (1 - smooth(span(t, 60, 950)));
    if (dark) {
      g.fillStyle = `rgba(6,12,46,${dark})`;
      g.fillRect(0, 0, W, H);
    }
    for (const s of flakes) {
      const e = Math.exp(-2.1 * sec);
      s.vx *= e;
      s.vy = s.vy * e + H * 0.15 * sec;
      s.x += (s.vx + Math.sin(t / 420 + s.ph) * H * 0.03) * sec;
      s.y += s.vy * sec;
      s.a += s.va * sec * 0.6;
      // They come round again from above.
      if (s.y > H * 1.08) ((s.y = -H * 0.08), (s.x = rnd(0, W)));
      putAt(g, s.s, s.x, s.y, { a: s.a, sx: settled ? 1 : easeOut(span(t, 0, 260)) });
    }

    const come = settled ? 1 : span(t, 250, 700),
      // The light goes round her, twice at first and then every few seconds.
      turnAt = t < 4200 ? t % 2100 : (t - 4200) % 5600,
      head = easeInOut(span(turnAt, 140, 1250)),
      tail = smooth(span(turnAt, 750, 2050)) * 0.999,
      beat = Math.sin((t / (t < LOUD ? 560 : 1100)) * Math.PI);
    ribbonOfLight(g, way, tail, head, tall * 0.026, T, { side: 0 });
    if (come)
      faded(g, clamp(come * 2, 0, 1), (g) =>
        her.draw(g, X, Y + (1 - easeOut(come)) * H * 0.12 - Math.abs(beat) * H * 0.01, {
          from: "shoot",
          to: "twirl",
          q: easeInOut(come),
          t: T,
          wind: lerp(2, 1.25, come),
          lean: 0.03 * beat,
          nod: 0.045 * beat,
        }),
      );
    ribbonOfLight(g, way, tail, head, tall * 0.026, T, { side: 1 });
    if (head > 0 && head < 1 && Math.random() < dt / 9) {
      const [x, y] = way(head);
      dust.add(x, y, { v: 0.12, s: 1.2, c: pick(cols) });
    }
    dust.step(g, dt);
    g.restore();
  };

  // It has no end: it is taken off with the next draw, or when the stage is left.
  const start = performance.now();
  let last = start;
  const next = (now) => {
    if (!alive() || !g.canvas.isConnected) return;
    requestAnimationFrame(next);
    const t = Math.max(0, now - start);
    if (!first && (settled || t > LOUD) && now - last < CALM_MS - 4) return;
    const dt = clamp(now - last, 0, 50);
    last = now;
    g.clearRect(0, 0, W, H);
    step(t, dt);
    if (first) {
      first = false;
      // This canvas shows it all now.
      root?.remove();
      props.root = null;
    }
  };
  requestAnimationFrame(next);
}
/**
 * stays: the scene is left standing behind the number and its colour, and the celebration goes
 * on until the next draw; o.settled starts it as it is later on, for a stage of another size.
 */
export const reveal = {
  carry: shorter.carry,
  exit() {},
  color,
  cheer,
  stays: true,
  gap: 180,
};
