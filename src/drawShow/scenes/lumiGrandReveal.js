// After the grand draw (lumiGrand.js): the figures of ice come to the centre, shedding
// frost. For the colour a great flake of light opens behind them in the band colour, splinters of
// that colour fly in from all over the stage and lock together into the card. The land has stayed
// behind them in the dark. In the celebration it lights up again: we draw back, the spires make
// room for the card, and flakes of ice go off under the northern light. Lumi herself is not in it.
// The palace and its sky stay ice; crystals, flakes and bursts round it take the band colour.
// That picture stays, quieter, until the next draw.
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
import { frostDust, iceFigures, iceFlake } from "./lumiIce.js";
import { dyed } from "./lumiGlory.js";
import { PALACE, sigil } from "./lumiPalace.js";
import { HORIZON } from "./lumiPlain.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  plateFace,
  plateInk,
  plateOf,
  settle,
  stepBack,
  tone,
  travel,
} from "./revealKit.js";
import { light } from "./starWhaleReveal.js";

/** The figures leave the wall as the ice they are cut from, shedding frost. */
function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv,
    f = field(card, number, { pad: 0.9, front: true }),
    ice = iceFigures(number, f.k),
    dust = frostDust(f.em * 3.4);
  if (rv) rv.go = true;
  const draw = (o = 1) => putAt(f.g, ice, 0, 0, { o });
  // The colour step lets go of it.
  f.cv.ice = { draw, wipe: f.wipe };
  draw();
  travel(o, { peak: 1.13, up: 0.07, turn: 1.6 });
  frames(f.cv, ms, (t, dt) => {
    f.wipe();
    draw();
    if (t < ms * 0.7 && Math.random() < dt / 14)
      dust.add(rnd(-0.5, 0.5) * f.w, rnd(-0.2, 0.4) * f.em, { v: 0.12, s: 1.5 });
    dust.step(f.g, dt, 0.35);
  });
}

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

const NIGHT = ["#17409a", "#123382", "#0f2a70", "#0b1f5e", "#2a57b4"];
const FLY = [60, 900], // the splinters come in
  FLAT = [960, 1240], // and close into a smooth card
  END = 1380;
async function color({ card, number, layer, band: hex }) {
  layer.style.opacity = 0;
  const band = plateInk(card, hex),
    old = [...card.querySelectorAll("canvas.cx")].find((e) => e.ice),
    f = field(card, number, { pad: 3 }),
    top = field(card, number, { pad: 1.3, front: true }),
    { g, em } = f,
    { w, h, r: corner } = plateOf(f),
    face = await plateFace(card, f.w, f.k, band),
    // How far a spot is inside the plate's edge.
    inside = (x, y) => corner - Math.hypot(Math.max(0, Math.abs(x) - (w / 2 - corner)), y),
    dust = frostDust(em * 3.4),
    R = Math.max(w * 0.62, h * 0.95),
    wheel = tinted(sigil(R, f.k), tone(band, 0.35)),
    shine = paintGlow(R, "255,255,255", 1);
  // The plate in pieces: a bent net of triangles, each its own shade. Those at the edge are
  // the ring, in the band colour; the others are the night inside it.
  const nx = 14,
    ny = 7,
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
        if (!p.some(([X, Y]) => inside(X, Y) > 0)) continue;
        const ring = inside(x, y) < h * 0.16;
        bits.push({
          p: p.map(([X, Y]) => [X - x, Y - y]),
          x,
          y,
          a: Math.atan2(y * 1.6, x) + rnd(-0.3, 0.3),
          far: rnd(2.2, 3.4) * em + Math.hypot(x, y),
          spin: rnd(-1, 1) * 5,
          col: ring ? tone(band, rnd(-0.12, 0.36)) : pick(NIGHT),
          // The middle first, then outwards.
          at: lerp(...FLY, 0.5 * (Math.hypot(x / w, (y / h) * 0.7) / 0.62) + rnd(0, 0.12)),
        });
      }
    }
  stepBack(number, old, 520, 560);
  let shown;
  await frames(f.cv, END, (t, dt) => {
    f.wipe();
    top.wipe();
    // All in place: from here on it is one smooth plate.
    const flat = smooth(span(t, ...FLAT)),
      open = easeBack(span(t, 0, 420)),
      out = 1 - span(t, FLAT[0] - 60, FLAT[1]);
    g.save();
    g.globalCompositeOperation = "lighter";
    putAt(g, wheel, 0, 0, { a: t / 700, sx: open * (1 + 0.25 * (1 - out)), o: out });
    putAt(g, wheel, 0, 0, { a: -t / 900, sx: open * 0.72, o: 0.6 * out });
    g.restore();
    // Those that have landed are cut to the plate; those in the air fly over it.
    const paintBits = (landed) => {
      for (const b of bits) {
        const u = span(t, b.at, b.at + 420);
        if (!u || (u >= 1) !== landed) continue;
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
    };
    if (flat < 1) {
      g.save();
      cardPath(g, w, h, corner);
      g.clip();
      paintBits(true);
      g.restore();
      g.save();
      paintBits(false);
      g.restore();
    }
    if (flat) {
      g.save();
      g.globalAlpha = flat;
      face(g);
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
    { land, palace, glory, Z, root } = props,
    wheel = (props.wheel ??= sigil(H * 0.46, k)),
    goesOn = !!root?.isConnected,
    t0 = goesOn ? props.t : 0,
    sky = (props.sky ??= props.makeSky()),
    CX = W / 2,
    HOR = H * HORIZON,
    // Drawn back: up to the flake on top, and to the edges of the picture.
    small = Math.min((W * 1.12) / PALACE.wide, (H * 0.93) / PALACE.tall) / Z,
    // The card hides the middle: the spires stand clear of it, on both sides.
    clear = Math.max(...cards.map((c) => Math.abs(c.x - CX) + c.w / 2)) / (Z * small) + 45,
    dust = frostDust(H),
    shine = paintGlow(H * 0.12, "170,225,255", 1),
    tints = [...new Set(bands)].map(light),
    tintOf = (i) => tints[i % tints.length],
    ice = ["#ffffff", "#9fe2ff", "#b7a8ff"],
    sizes = [0.07, 0.048, 0.032, 0.022],
    kinds = sizes.map((r) => iceFlake(r * H, k, 0.3)),
    // Without a glow: that of a warm colour turns muddy on the blue.
    kindsTint = sizes.map((r, i) => dyed(iceFlake(r * H, k, 0), tintOf(i))),
    unit = scaled(iceFlake(H * 0.18, k, 0.35), 1 / (H * 0.18)),
    // Two bursts in three are of the colour.
    unitsTint = [0, 1].map((i) => dyed(scaled(iceFlake(H * 0.18, k, 0), 1 / (H * 0.18)), tintOf(i))),
    ofIce = (i) => i % 3 === 2;
  glory.tint(tints);
  // One round in the sky after another, at both sides of the palace and over it.
  const list = [],
    bangs = iceFireworks(list, [...unitsTint, unit], (i) => !ofIce(i));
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
      s: (i % 3 === 0 ? kindsTint : kinds)[i < 6 ? 0 : i < 18 ? 1 : i < 36 ? 2 : 3],
      x: settled ? rnd(0, W) : c.x + Math.cos(a) * c.w * 0.4,
      y: settled ? rnd(0, H) : c.y + Math.sin(a) * c.h * 0.4,
      vx: Math.cos(a) * v * 1.35,
      vy: Math.sin(a) * v * 0.95,
      a: rnd(0, TAU),
      va: rnd(-2.4, 2.4),
      ph: rnd(0, TAU),
    };
  });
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
      colour = settled ? 1 : smooth(span(t, 0, 900)),
      lz = 1.07;
    g.save();
    behindCards(g, W, H, cards.map(plateOf));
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
      (x, y, s, n) => {
        for (let i = 0; i < 18; i++)
          dust.add(x, y, { v: (s / H) * 3.2, s: 1.4, life: 900, c: ofIce(n) ? pick(ice) : i % 3 ? `rgb(${tintOf(n % 3)})` : "#ffffff" });
      },
      { tint: (i) => (ofIce(i) ? ice[1] : `rgb(${tintOf(i % 3)})`) },
    );
    const place = () => {
      g.save();
      g.translate(CX, base);
      g.scale(s, s);
    };
    place();
    glory.behind(g, T, 1, 1e4, wheel, 0.7, colour);
    g.restore();
    if (q === 1) {
      if (!still) {
        still = sheet(W, H, k);
        stand(still.g, 1, T);
      }
      g.drawImage(still.cv, 0, 0, W, H);
    } else stand(g, q, T);
    place();
    palace.flake(g, 0, 0, 1, T);
    glory.before(g, T, 1, 1e4, shine, 0.8, colour);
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
  carry,
  exit() {},
  color,
  cheer,
  stays: true,
  gap: 180,
};
