// After Lumi's castle: the figures leave the wall as the ice they were cut from and come to the
// centre, shedding frost. For the colour a ribbon of light in the band colour whips round them
// and crystals of that colour grow out from behind until they close into the card. In the
// celebration the castle rises behind the card, and before it Lumi, small, turns on her toes in a
// spiral of light.
import { clamp, easeInOut, easeOut, pick, rnd, TAU } from "../paintKit.js";
import { easeBack, lerp, poly, putAt, smooth, span } from "./kit.js";
import { hexOf } from "./jarReveal.js";
import { iceCastle, SPAN, TALL } from "./lumiCastle.js";
import { faded, frostDust, iceFigures, iceFlake, ribbonOfLight } from "./lumiIce.js";
import { lumi } from "./lumiPuppet.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  party,
  settle,
  tone,
  travel,
} from "./revealKit.js";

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
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
    { duration: ms, fill: "forwards" },
  );

const rgbOf = (c) => c.match(/\d+/g).slice(0, 3).join();
/** The threads of the ribbon in the band colour. */
const threads = (band) => {
  const low = rgbOf(tone(band, -0.12)),
    mid = rgbOf(tone(band, 0.15)),
    top = rgbOf(tone(band, 0.6));
  return [low, low, low, low, low, mid, mid, top, "255,255,255", "255,255,255"];
};

const GROW = [120, 860], // the crystals grow
  FLAT = [820, 1120], // and close into a smooth card
  END = 1240;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.ice),
    f = field(card, number, { pad: 1.3 }),
    top = field(card, number, { pad: 1.3, front: true }),
    { g, w, h, em, corner } = f,
    tones = threads(band),
    dust = frostDust(em * 3.4);
  // The card in pieces: a bent net of triangles, each its own shade.
  const nx = 9,
    ny = 4,
    knot = Array.from({ length: ny + 1 }, (_, j) =>
      Array.from({ length: nx + 1 }, (_, i) => {
        const inX = i > 0 && i < nx,
          inY = j > 0 && j < ny;
        return [
          (i / nx - 0.5) * w + (inX ? rnd(-0.32, 0.32) * (w / nx) : 0),
          (j / ny - 0.5) * h + (inY ? rnd(-0.32, 0.32) * (h / ny) : 0),
        ];
      }),
    ),
    bits = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const [a, b, c, d] = [knot[j][i], knot[j][i + 1], knot[j + 1][i + 1], knot[j + 1][i]];
      for (const p of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
        const x = (p[0][0] + p[1][0] + p[2][0]) / 3,
          y = (p[0][1] + p[1][1] + p[2][1]) / 3;
        bits.push({
          p,
          x,
          y,
          col: tone(band, rnd(-0.2, 0.34)),
          at: (Math.hypot(x / w, (y / h) * 0.7) / 0.62) * 0.62 + rnd(0, 0.08),
        });
      }
    }
  // Crystals that stand out past its edge for a moment, in clusters of one long and two short.
  const spikes = [
    [-0.42, -0.5, -2],
    [-0.1, -0.5, -1.7],
    [0.27, -0.5, -1.35],
    [0.5, -0.36, -0.7],
    [0.5, 0.2, 0.25],
    [0.33, 0.5, 1.2],
    [-0.04, 0.5, 1.65],
    [-0.36, 0.5, 1.95],
    [-0.5, 0.24, 2.9],
    [-0.5, -0.3, 3.55],
  ].flatMap(([x, y, a], i) =>
    [
      [-0.42, 0.62],
      [0.4, 0.5],
      [0, 1],
    ].map(([off, l]) => ({
      x: x * w * 0.98 - Math.sin(a) * off * em * 0.34,
      y: y * h * 0.96 + Math.cos(a) * off * em * 0.34,
      a: a + off * 0.75,
      l: em * l * rnd(0.32, 0.46),
      w: em * rnd(0.17, 0.23) * (0.6 + l * 0.4),
      at: 0.4 + (i % 4) * 0.06 + rnd(0, 0.05),
      lit: tone(band, 0.45),
      low: tone(band, -0.1),
    })),
  );
  // Once and a half round the card, the near side in front of the figures.
  const way = (s) => {
    const a = -2.6 + s * TAU * 1.6;
    return [
      Math.cos(a) * (w * 0.5 + em * 0.5),
      Math.sin(a) * h * 0.52 + (0.5 - s) * em * 0.5,
      Math.sin(a) > 0 ? 1 : 0,
    ];
  };
  let shown;
  await frames(f.cv, END, (t, dt) => {
    f.wipe();
    top.wipe();
    const q = span(t, ...GROW),
      flat = smooth(span(t, ...FLAT)),
      head = easeInOut(span(t, 0, 760)),
      tail = easeInOut(span(t, 260, 960)),
      light = { tones, o: 1 };
    ribbonOfLight(g, way, tail, head, em * 0.12, t, { ...light, side: 0 });
    for (const s of spikes) {
      const u = easeBack(span(q, s.at, s.at + 0.3)) * (1 - flat);
      if (u <= 0) continue;
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.a);
      g.fillStyle = s.lit;
      poly(g, [[-em * 0.1, -s.w / 2], [s.l * u * 0.45, -s.w / 2], [s.l * u, 0], [-em * 0.1, 0]]);
      g.fill();
      g.fillStyle = s.low;
      poly(g, [[-em * 0.1, s.w / 2], [s.l * u * 0.45, s.w / 2], [s.l * u, 0], [-em * 0.1, 0]]);
      g.fill();
      g.restore();
    }
    g.save();
    cardPath(g, w, h, corner);
    g.clip();
    for (const b of bits) {
      const u = easeOut(span(q, b.at, b.at + 0.3));
      if (!u) continue;
      const z = u * 1.04;
      poly(g, b.p.map(([x, y]) => [b.x + (x - b.x) * z, b.y + (y - b.y) * z]));
      g.fillStyle = b.col;
      g.fill();
      if (u < 1) {
        g.fillStyle = `rgba(255,255,255,${(1 - u) * 0.75})`;
        g.fill();
        if (Math.random() < dt / 420) dust.add(b.x, b.y, { v: 0.3, s: 1.6 });
      } else if (flat < 1) {
        g.strokeStyle = `rgba(255,255,255,${0.4 * (1 - flat)})`;
        g.lineWidth = em * 0.008;
        g.stroke();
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
    // The ice of the figures thaws into the card's own.
    if (old) {
      old.ice.wipe();
      old.ice.draw(1 - smooth(span(t, FLAT[0], END - 40)));
    }
    ribbonOfLight(top.g, way, tail, head, em * 0.12, t, { ...light, side: 1 });
    dust.step(top.g, dt, 0.3);
    if (!shown && t > FLAT[1] - 120) shown = settle(layer, 200);
  });
  f.cv.remove();
  top.cv.remove();
  old?.remove();
  await shown;
}

/* ---------- the celebration ---------- */

function cheer(o) {
  const { g, W, H, cards, bands, ms } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    left = Math.min(...cards.map((c) => c.x - c.w / 2)),
    room = Math.max(H * 0.34, left),
    // The castle towers over the card and over her.
    z = Math.min((W * 0.94) / SPAN, (H * 0.9) / TALL),
    castle = iceCastle(z, k),
    CX = W / 2,
    GY = H * 0.95,
    tall = Math.min(H * 0.34, room * 0.9),
    her = lumi(tall),
    // Clear of the label of the round in the corner, and of the card.
    X = Math.min(
      Math.max(room * 0.42, W * 0.135 + tall * 0.28),
      CX - SPAN * z * 0.36,
    ),
    Y = H * 0.965,
    dust = frostDust(H),
    cols = ["#ffffff", "#9fe2ff", "#b7a8ff", ...bands.map((b) => hexOf(tone(b, 0.35)))],
    kinds = [0.075, 0.05, 0.032, 0.022].map((r) => iceFlake(r * H, k, 0.3));
  // Flakes blown out from behind the card, that then float down.
  const flakes = Array.from({ length: 44 }, (_, i) => {
    const c = pick(cards),
      a = rnd(0, TAU),
      v = H * rnd(0.5, 1.7);
    return {
      s: kinds[i < 5 ? 0 : i < 14 ? 1 : i < 28 ? 2 : 3],
      x: c.x + Math.cos(a) * c.w * 0.4,
      y: c.y + Math.sin(a) * c.h * 0.4,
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
  party(o, (t, dt, sec, out) => {
    g.save();
    behindCards(g, W, H, cards);
    // Not behind her or the flakes, so it comes first.
    const built = span(t, 0, 950);
    faded(g, out, (g) => castle.draw(g, CX, GY, built, { t }));
    for (const [x, y] of built < 1 ? castle.tips(built) : [])
      if (Math.random() < dt / 90)
        dust.add(CX + x, GY + y, { v: 0.14, c: pick(cols) });
    for (const s of flakes) {
      const e = Math.exp(-2.1 * sec);
      s.vx *= e;
      s.vy = s.vy * e + H * 0.16 * sec;
      s.x += (s.vx + Math.sin(t / 420 + s.ph) * H * 0.03) * sec;
      s.y += s.vy * sec;
      s.a += s.va * sec;
      putAt(g, s.s, s.x, s.y, { a: s.a, sx: easeOut(span(t, 0, 260)), o: out });
    }

    const come = span(t, 0, 340),
      head = easeInOut(span(t, 120, 1250)),
      tail = smooth(span(t, 900, ms - 100)) * 0.98,
      beat = Math.sin((t / 560) * Math.PI);
    ribbonOfLight(g, way, tail, head, tall * 0.026, t, { side: 0, o: out });
    faded(g, clamp(come * 3, 0, 1) * out, (g) =>
      her.draw(g, X, Y + (1 - easeOut(come)) * H * 0.12 - Math.abs(beat) * H * 0.012, {
      from: "shoot",
      to: "twirl",
      q: easeInOut(come),
      t,
      wind: lerp(2, 1.25, come),
      lean: 0.035 * beat,
      nod: 0.05 * beat,
    }),
    );
    ribbonOfLight(g, way, tail, head, tall * 0.026, t, { side: 1, o: out });
    if (head < 1 && Math.random() < dt / 9) {
      const [x, y] = way(head);
      dust.add(x, y, { v: 0.12, s: 1.2, c: pick(cols) });
    }
    if (Math.random() < dt / 24) {
      const c = pick(cards),
        a = rnd(0, TAU);
      dust.add(c.x + Math.cos(a) * c.w * 0.56, c.y + Math.sin(a) * c.h * 0.62, {
        v: 0.1,
        s: 1.4,
        life: 900,
        c: pick(cols),
      });
    }
    g.globalAlpha = out;
    dust.step(g, dt);
    g.restore();
  });
}
export const reveal = { carry, exit, color, cheer, gap: 180 };
