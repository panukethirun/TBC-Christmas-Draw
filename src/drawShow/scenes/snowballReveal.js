// After the snowballs on the glass: the number comes off it shedding crumbs, and what still
// sticks to the glass loses its hold and slides away. For the colour snowballs dyed in the
// band colour hit one after another, and their splats join and are patted smooth into the
// card. The celebration is a snowball fight between two forts, some of it landing on the glass.
import { clamp, easeOut, paintGlow, pick, rnd, TAU } from "../paintKit.js";
import { easeBack, lerp, lin, pic, putAt, rad, smooth, span } from "./kit.js";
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
import { asPic, ballPic, light, makeCloud, splatMap } from "./snowball.js";

// Painted at the first use and kept: every heap of snow takes its lumps from it.
let kept;
const cloudy = () => (kept ??= makeCloud());
/** The colours of snow dyed in a band colour, for light(): frosty where it catches the light. */
function dyeOf(band) {
  const stops = [
      [0, -0.24],
      [0.5, 0.04],
      [0.8, 0.3],
      [0.92, 0.52],
      [1, 0.94],
    ].map(([at, q]) => [at, tone(band, q).match(/\d+/g).map(Number)]),
    dye = new Uint8ClampedArray(256 * 3);
  for (let i = 0, j = 1; i < 256; i++) {
    const s = i / 255;
    while (stops[j][0] < s) j++;
    const [a, from] = stops[j - 1],
      [b, to] = stops[j];
    for (let n = 0; n < 3; n++)
      dye[i * 3 + n] = lerp(from[n], to[n], (s - a) / (b - a));
  }
  return dye;
}
const paintSplat = (rx, ry, size, cloud, arms, dye) => {
  const m = splatMap(rx, ry, size, cloud, arms);
  return asPic(light(m.h, m.cover, m.w, m.H, dye), size);
};
const paintFleck = (c) =>
  pic(16, 16, 8, 8, 2, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 8, [
      [0, c(1)],
      [0.5, c(0.9)],
      [1, c(0)],
    ]);
    g.fillRect(-8, -8, 16, 16);
  });
const WHITE = (a) => `rgba(244,250,253,${a})`;

/** Snow thrown about: bits of { x, y, vx, vy, s, p, … } that fall and are gone. */
function powder(fall) {
  let bits = [];
  return {
    add: (b) => bits.push({ a: rnd(0, TAU), va: rnd(-4, 4), age: 0, ...b }),
    step(g, sec, o = 1) {
      const drag = Math.exp(-1.7 * sec);
      bits = bits.filter((b) => (b.age += sec) < b.life);
      for (const b of bits) {
        b.vx *= drag;
        b.vy = b.vy * drag + fall * sec;
        b.x += b.vx * sec;
        b.y += b.vy * sec;
        putAt(g, b.p, b.x, b.y, {
          a: b.a + b.va * b.age,
          sx: b.s,
          o: o * Math.min(1, (1 - b.age / b.life) * 3),
        });
      }
    },
  };
}

function carry(o) {
  const { card, number, finals, ms, delay = 0 } = o,
    rv = finals[0]?.rv;
  if (rv) rv.go = true;
  travel(o, { peak: 1.15, up: 0.1, turn: -1.4 });
  const f = field(card, number, {
      pad: { l: 0.6, r: 0.6, t: 0.6, b: 2.2 },
      front: true,
    }),
    { g, w, h, em } = f,
    fleck = rv?.fleck ?? paintFleck(WHITE),
    cloud = rv ? null : cloudy(),
    crumbs =
      rv?.crumbs ??
      [0, 1].map(() => paintSplat(em * 0.1, em * 0.075, f.k, cloud, 0)),
    // Their size in the scene, against that of the number here.
    size = rv ? (em * 0.08) / crumbs[0].h : 1,
    snow = powder(em * 7);
  let owed = 0;
  frames(f.cv, delay + ms + 260, (t0, dt, sec) => {
    const t = t0 - delay;
    f.wipe();
    // Most of it comes loose at the start and as the number swings back down.
    if (t > 0 && t < ms * 0.86)
      owed += sec * (t < ms * 0.3 ? 110 : t < ms * 0.55 ? 34 : 60);
    for (; owed > 1; owed--) {
      const lump = Math.random() < 0.42;
      snow.add({
        x: rnd(-0.4, 0.4) * w,
        y: rnd(-0.22, 0.3) * h,
        vx: rnd(-1, 1) * em * 0.7,
        vy: rnd(-1.1, 0.3) * em,
        s: lump ? size * rnd(0.4, 1.2) : (em * rnd(0.008, 0.02)) / 5,
        p: lump ? pick(crumbs) : fleck,
        life: rnd(0.3, 0.75),
      });
    }
    snow.step(g, sec);
  }).then(() => f.cv.remove());
}
// The last of it slides off the glass before that is gone.
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.68 }, { opacity: 0 }],
    { duration: ms * 0.9, fill: "forwards" },
  );

/** Where the balls land, in halves of the card, in the order they are thrown. */
const HITS = [
  [-0.56, -0.3],
  [0.55, 0.28],
  [-0.05, 0.04],
  [0.6, -0.42],
  [-0.62, 0.42],
  [0.2, -0.36],
  [-0.2, 0.46],
];
const FLY = 190,
  FIRST = 170, // the first ball lands
  EVERY = 92;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 2.4, r: 2.4, t: 1.6, b: 2.9 } }),
    { g, w, h, em, corner, k } = f,
    cloud = cloudy(),
    dye = dyeOf(band),
    size = Math.min(1, 76 / em),
    splats = [0, 1].map(() =>
      paintSplat(em * 0.66, em * 0.52, size, cloud, 15, dye),
    ),
    R = em * 0.24,
    balls = Array.from({ length: 3 }, (_, i) =>
      ballPic(R, size, (i / 3) * TAU, cloud, dye),
    ),
    crumbs = [0, 1].map(() =>
      paintSplat(em * 0.07, em * 0.055, k, cloud, 0, dye),
    ),
    fleck = paintFleck((a) => tone(band, 0.3, a)),
    puff = paintGlow(em * 0.5, tone(band, 0.55).slice(5, -3), 1),
    snow = powder(em * 7);
  // The same snow patted flat: a slab in the shape of the card.
  const slab = (() => {
    const W = Math.round(w * size),
      H = Math.round(h * size),
      r = corner * size,
      map = new Float32Array(W * H),
      cover = new Float32Array(W * H).fill(1),
      s = 128 / H;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        // How far inside the edge, round the corners too.
        const dx = Math.max(0, Math.abs(x - W / 2) - (W / 2 - r)),
          dy = Math.max(0, Math.abs(y - H / 2) - (H / 2 - r)),
          e = clamp((r - Math.hypot(dx, dy)) / (em * size * 0.09), 0, 1);
        map[y * W + x] =
          em * size * 0.05 * Math.sqrt(e * (2 - e)) +
          em * size * 0.026 * cloud(x * s * 0.8, y * s * 0.8) +
          em * size * 0.0024 * cloud(x * s * 5, y * s * 5 + 40);
      }
    return asPic(light(map, cover, W, H, dye), size);
  })();
  const hits = HITS.map(([x, y], i) => ({
      x: (x * w) / 2,
      y: (y * h) / 2,
      at: FIRST + i * EVERY - i * i * 2,
      p: splats[i % 2],
      a: rnd(-0.3, 0.3),
      flip: i % 3 === 2 ? -1 : 1,
      s: i === 2 ? 1.12 : rnd(0.9, 1.05),
      from: (i % 2 ? 1 : -1) * rnd(1.4, 2) * em,
      roll: rnd(0, 3),
    })),
    last = hits.at(-1).at,
    flat = last + 60, // they are patted smooth from here
    full = flat + 240,
    end = full + 330;
  const shown = new Promise((r) => setTimeout(r, full)).then(() =>
    settle(layer, 190),
  );
  await frames(f.cv, end, (t, dt, sec) => {
    f.wipe();
    let knock = 0;
    for (const b of hits)
      if (t >= b.at) {
        knock += Math.exp(-(t - b.at) / 50);
        if (b.done) continue;
        b.done = true;
        for (let i = 0; i < 20; i++) {
          const a = rnd(0, TAU),
            v = em * rnd(0.6, 4),
            lump = i % 3 === 0;
          snow.add({
            x: b.x + Math.cos(a) * em * 0.45,
            y: b.y + Math.sin(a) * em * 0.35,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v - em * 0.8,
            s: lump ? rnd(0.4, 1.2) : (em * rnd(0.008, 0.022)) / 5,
            p: lump ? pick(crumbs) : fleck,
            life: rnd(0.25, 0.6),
          });
        }
      }
    // Every hit knocks the card a little.
    knock *= em * 0.018;
    g.translate(Math.sin(t / 7) * knock, Math.cos(t / 8.5) * knock);
    const pat = smooth(span(t, flat, full - 20)),
      off = span(t, flat + 30, full + 60);
    // What lies outside the card slumps off as the rest is smoothed.
    for (const b of hits) {
      if (t < b.at || off >= 1) continue;
      const land = 0.5 + 0.5 * easeBack(span(t, b.at, b.at + 80)),
        s = b.s * land;
      putAt(g, b.p, b.x, b.y + off * off * em * 0.7, {
        a: b.a,
        sx: s * b.flip * (1 - 0.12 * off),
        sy: s,
        o: 1 - off ** 2,
      });
    }
    if (pat > 0) {
      g.save();
      if (pat > 0.5) {
        cardPath(g, w, h, corner);
        g.shadowColor = `rgba(6,31,26,${0.84 * (pat - 0.5)})`;
        g.shadowBlur = em * 0.16 * k;
        g.shadowOffsetY = em * 0.06 * k;
        g.fillStyle = band;
        g.globalAlpha = smooth(span(pat, 0.5, 1));
        g.fill();
        g.shadowColor = "transparent";
      }
      cardPath(g, w, h, corner);
      g.clip();
      // It spreads from where the balls hit.
      for (const b of hits) {
        const r = lerp(em * 0.2, w * 0.75, pat);
        g.globalAlpha = smooth(clamp(pat * 1.6, 0, 1)) * 0.75;
        g.save();
        g.beginPath();
        g.ellipse(b.x, b.y, r, r * 0.7, b.a, 0, TAU);
        g.clip();
        g.drawImage(slab.cv, -w / 2, -h / 2, w, h);
        g.restore();
      }
      g.globalAlpha = smooth(span(pat, 0.7, 1));
      g.drawImage(slab.cv, -w / 2, -h / 2, w, h);
      // Packed tight, its colour deepens.
      g.globalAlpha = 0.6 * smooth(span(t, flat + 110, full + 60));
      g.fillStyle = band;
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    }
    for (const b of hits) {
      const q = 1 - (b.at - t) / FLY;
      if (q > 0 && q < 1) {
        // From below and in front, on a lob, with a fainter ball behind for the speed.
        const at = (u) => {
          const z = 1 + 1.5 * (1 - u);
          return [
            lerp(b.x + b.from, b.x, u),
            lerp(em * 2.8, b.y, u) - Math.sin(Math.PI * u) * em * 0.75,
            1.5 * z,
          ];
        };
        for (const [back, o] of [
          [0.1, 0.14],
          [0.05, 0.28],
          [0, 1],
        ]) {
          const [x, y, z] = at(Math.max(0, q - back));
          putAt(g, balls[Math.floor(b.roll + q * 5) % 3], x, y, {
            sx: z * 0.62,
            o: o * Math.min(1, q * 20),
          });
        }
      }
      const s = span(t, b.at, b.at + 260);
      if (s > 0 && s < 1)
        for (let i = 0; i < 5; i++) {
          const a = i * 1.26 + b.roll,
            r = em * (0.25 + 0.35 * easeOut(s)),
            d = em * (0.3 + 0.35 * easeOut(s));
          g.globalAlpha = 0.28 * (1 - s);
          g.drawImage(
            puff.cv,
            b.x + Math.cos(a) * d - r,
            b.y + Math.sin(a) * d * 0.8 - r,
            r * 2,
            r * 2,
          );
        }
      g.globalAlpha = 1;
    }
    snow.step(g, sec);
  });
  f.cv.remove();
  await shown;
}

/* ---------- the celebration ---------- */

/** A wall of snow blocks, w x h, standing on its origin; its top runs up and down. */
function paintFort(w, h, size, cloud) {
  const W = Math.round(w * size),
    H = Math.round(h * size),
    map = new Float32Array(W * H),
    cover = new Float32Array(W * H),
    bh = H / 4,
    bw = W / 5,
    s = 60 / H;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const c = cloud(x * s, y * s),
        row = Math.floor(y / bh),
        px = x + (row % 2 ? bw / 2 : 0) + c * 5 * size,
        py = y + cloud(x * s + 50, y * s) * 4 * size,
        u = Math.abs((((px % bw) + bw) % bw) / bw - 0.5) * 2,
        v = Math.abs((((py % bh) + bh) % bh) / bh - 0.5) * 2,
        // Merlons along the top, and the ends slope away.
        gap = row === 0 && Math.floor(px / bw) % 2 === 1,
        side = Math.min(x, W - x) / (W * 0.06),
        e = Math.min((1 - u) * bw * 0.22, (1 - v) * bh * 0.3, side * 6 * size),
        d = clamp(e / (4 * size), 0, 1);
      if (gap || side < 0.15 + c * 0.3) continue;
      cover[y * W + x] = 1;
      map[y * W + x] =
        size * 6 * Math.sqrt(d * (2 - d)) +
        size * 5 * c +
        size * 0.7 * cloud(x * s * 6, y * s * 6);
    }
  const p = asPic(light(map, cover, W, H), size);
  p.ox = w / 2;
  p.oy = h;
  return p;
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    cloud = cloudy(),
    size = Math.min(1, 700 / H),
    dyes = [undefined, ...bands.map(dyeOf)],
    R = H * 0.045,
    S = H * 0.085,
    kinds = dyes.map((dye, i) => ({
      ball: ballPic(R, size, i, cloud, dye),
      splat: paintSplat(S * 1.1, S, size, cloud, 13, dye),
      crumb: paintSplat(H * 0.012, H * 0.009, k, cloud, 0, dye),
      fleck: paintFleck(i ? (a) => tone(bands[i - 1], 0.35, a) : WHITE),
    })),
    fort = paintFort(H * 0.42, H * 0.17, size, cloud),
    puff = paintGlow(H * 0.06, "232,242,248", 1),
    snow = powder(H * 1.7),
    kind = (i) => kinds[i % 3 === 1 ? 1 + (i % bands.length) : 0];
  // A pennant on a stick for each fort.
  const flag = (x, y, way, t, c) => {
    const l = H * 0.12,
      wave = (u) => Math.sin(t / 110 - u * 5) * H * 0.006 * u;
    g.strokeStyle = "#8a5f3a";
    g.lineWidth = H * 0.006;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y - l);
    g.stroke();
    g.fillStyle = lin(g, x, 0, x + way * H * 0.085, 0, [
      [0, tone(c, -0.2)],
      [0.35, tone(c, 0.2)],
      [0.65, tone(c, -0.12)],
      [1, tone(c, 0.12)],
    ]);
    g.beginPath();
    g.moveTo(x, y - l);
    for (let i = 1; i <= 8; i++)
      g.lineTo(
        x + (way * H * 0.085 * i) / 8,
        y - l + (H * 0.03 * i) / 8 + wave(i / 8),
      );
    for (let i = 8; i >= 0; i--)
      g.lineTo(
        x + (way * H * 0.085 * i) / 8,
        y - l + H * 0.06 - (H * 0.03 * i) / 8 + wave(i / 8),
      );
    g.fill();
  };
  // Throws across the stage, in pairs that meet, and at the glass beside the cards.
  const cross = Array.from({ length: 26 }, (_, i) => ({
    way: i % 2 ? -1 : 1,
    t0: 130 + Math.floor(i / 2) * 105 + rnd(0, 40),
    ms: rnd(620, 820),
    top: rnd(0.35, 0.85),
    y0: rnd(0.78, 0.86),
    y1: rnd(0.45, 0.9),
    meet: i % 6 < 2,
    r: rnd(0.5, 0.95),
    k: kind(i + (i >> 1)),
    a: rnd(0, TAU),
  }));
  // The two of a pair start together and burst where they meet.
  for (let i = 0; i < cross.length; i += 6)
    Object.assign(cross[i + 1], {
      t0: cross[i].t0,
      ms: cross[i].ms,
      top: cross[i].top,
      y0: cross[i].y0,
      y1: cross[i].y1,
    });
  const marks = [];
  for (let n = 0; n < 300 && marks.length < 11; n++) {
    const x = rnd(0.05, 0.95) * W,
      y = rnd(0.12, 0.72) * H;
    if (
      cards.some(
        (c) =>
          Math.abs(x - c.x) < c.w / 2 + S * 1.1 &&
          Math.abs(y - c.y) < c.h / 2 + S * 1.1,
      ) ||
      marks.some((m) => Math.hypot(m.x - x, m.y - y) < S * 2.4)
    )
      continue;
    const i = marks.length;
    marks.push({
      x,
      y,
      at: 150 + i * 105,
      k: kind(i + 1),
      s: rnd(0.75, 1.2),
      a: rnd(-0.4, 0.4),
      from: (i % 2 ? 1 : -1) * W * 0.3,
      v: rnd(0.02, 0.07),
    });
  }
  const burst = (x, y, kd, n, v) => {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU),
        s = v * rnd(0.2, 1) * H,
        lump = i % 3 === 0;
      snow.add({
        x: x + Math.cos(a) * R * 0.5,
        y: y + Math.sin(a) * R * 0.5,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - H * 0.12,
        s: lump ? rnd(0.5, 1.5) : (H * rnd(0.002, 0.006)) / 5,
        p: lump ? kd.crumb : kd.fleck,
        life: rnd(0.35, 0.95),
      });
    }
  };
  const breath = [];
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    // On the glass: each splat sags, and at the end they all let go.
    for (const m of marks) {
      if (t < m.at) continue;
      if (!m.done) {
        m.done = true;
        burst(m.x, m.y, m.k, 14, 0.6);
        breath.push({ x: m.x, y: m.y, age: 0 });
      }
      const s = (t - m.at) / 1000,
        land = 0.5 + 0.5 * easeBack(span(t, m.at, m.at + 90)),
        go = Math.max(0, 1 - out),
        y = m.y + H * (m.v * s * s + 0.5 * go * go);
      putAt(g, m.k.splat, m.x, y, {
        a: m.a,
        sx: m.s * land * (1 - 0.06 * s),
        sy: m.s * land * (1 + 0.1 * s + 0.2 * go),
        o: Math.min(1, out * 1.8),
      });
    }
    for (const c of cross) {
      const q = (t - c.t0) / c.ms;
      if (q <= 0 || q >= 1 || c.hit) continue;
      const at = (u) => [
          c.way > 0 ? lerp(W * 0.1, W * 1.04, u) : lerp(W * 0.9, -W * 0.04, u),
          H * (lerp(c.y0, c.y1, u) - c.top * 4 * u * (1 - u) * 0.9),
        ],
        [x, y] = at(q);
      if (c.meet && q >= 0.5) {
        c.hit = true;
        if (c.way > 0) breath.push({ x, y, age: 0 });
        burst(x, y, c.k, 16, 0.55);
        continue;
      }
      for (const [b, a] of [
        [0.035, 0.2],
        [0.018, 0.35],
      ]) {
        const [bx, by] = at(Math.max(0, q - b));
        putAt(g, c.k.ball, bx, by, { sx: c.r, o: a * out });
      }
      putAt(g, c.k.ball, x, y, { sx: c.r, o: Math.min(1, out * 2) });
      if (Math.random() < sec * 26)
        snow.add({
          x,
          y,
          vx: rnd(-1, 1) * H * 0.05,
          vy: 0,
          s: (H * rnd(0.002, 0.005)) / 5,
          p: c.k.fleck,
          life: rnd(0.3, 0.6),
        });
    }
    // Thrown at the glass, growing as they come.
    for (const m of marks) {
      const q = 1 - (m.at - t) / 260;
      if (q <= 0 || q >= 1) continue;
      const z = 1 + 4.5 * (1 - q),
        ex = W / 2,
        ey = H * 0.5,
        x = ex + lerp(m.from * 4, m.x - ex, q) / z,
        y =
          ey +
          (lerp(H * 1.5, m.y - ey, q) - Math.sin(Math.PI * q) * H * 0.8) / z;
      putAt(g, m.k.ball, x, y, { sx: (1.5 * m.s) / z, o: Math.min(1, q * 5) });
    }
    for (const b of breath) {
      b.age += dt;
      const q = b.age / 330;
      if (q >= 1) continue;
      const r = S * (0.8 + 1.1 * easeOut(q));
      g.globalAlpha = 0.5 * (1 - q) * out;
      g.drawImage(puff.cv, b.x - r, b.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    snow.step(g, sec, out);
    const rise = easeBack(span(t, 0, 360)) * smooth(clamp(out * 1.3, 0, 1));
    for (const way of [1, -1]) {
      const x = way > 0 ? H * 0.17 : W - H * 0.17,
        y = H * 1.02 + (1 - rise) * H * 0.34;
      flag(
        x + way * H * 0.09,
        y - H * 0.13,
        way,
        t + way * 90,
        bands[way > 0 ? 0 : bands.length - 1],
      );
      putAt(g, fort, x, y, { sx: way, sy: 1 });
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
