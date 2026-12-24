// After the guiding star: it rises and takes the number with it on its ray. For the colour it
// circles the number once, and the light it trails, now in the band colour, swirls in behind
// the number and closes into the card. The celebration is a clear winter night: shooting
// stars, a sky that turns, and constellations in the shapes of Christmas.
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  pick,
  rnd,
  TAU,
} from "../paintKit.js";
import { lerp, lin, pic, putAt, rad, smooth, span } from "./kit.js";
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
import {
  drawStar,
  paintBeam,
  paintCore,
  paintGlint,
  paintHairs,
  paintRays,
  ray,
} from "./star.js";

const UP = -TAU / 4;
const rgbOf = (c) =>
  c
    .match(/[\d.]+/g)
    .slice(0, 3)
    .join();
/** Its canvas has room for the star above the number and on its way round the card. */
const PAD = { l: 2, r: 2, t: 2.9, b: 1.7 };
const sharp = () => Math.min(devicePixelRatio || 1, 1.5);
// Where the star waits above the number, in em, and how large it is there.
const PERCH = -1.27,
  SMALL = 0.68;

/** Dust the star sheds: { x, y, vx, vy, s, p, life } that twinkles and sinks. */
export function stardust(fall) {
  let bits = [];
  return {
    add: (b) => bits.push({ age: 0, ph: rnd(0, TAU), ...b }),
    step(g, sec, o = 1) {
      bits = bits.filter((b) => (b.age += sec) < b.life);
      const drag = Math.exp(-2.2 * sec);
      for (const b of bits) {
        b.vx *= drag;
        b.vy = b.vy * drag + fall * sec;
        b.x += b.vx * sec;
        b.y += b.vy * sec;
        const q = 1 - b.age / b.life,
          s = b.s * (0.5 + 0.5 * q);
        g.globalAlpha =
          o * q * (0.45 + 0.55 * Math.sin(b.age * 26 + b.ph) ** 2);
        g.drawImage(b.p.cv, b.x - s, b.y - s, s * 2, s * 2);
      }
      g.globalAlpha = 1;
    },
  };
}

function carry(o) {
  const { card, number, finals, scene, kx, ky, ms, delay = 0 } = o,
    rv = finals[0]?.rv,
    f = field(card, number, { pad: PAD, k: sharp() }),
    { g, em } = f;
  const nb = number.getBoundingClientRect(),
    sb = scene.getBoundingClientRect(),
    zoom = nb.width / number.offsetWidth || 1,
    // How large a pixel of the scene is on the card, before it has moved.
    q = (sb.width / scene.offsetWidth || 1) / zoom,
    // On a low stage it waits nearer to the number.
    perch = Math.max(
      em * PERCH,
      em * 0.3 - (nb.top + nb.height / 2 - sb.top) / zoom,
    ),
    S = em * 0.53,
    pics = rv ?? {
      rays: paintRays(S, f.k),
      hairs: paintHairs(S, f.k),
      core: paintCore(S, f.k),
    },
    high = rv ? rv.NY - rv.END.y : em * 1.6,
    // In a group the light is narrower, and one picture of it serves them all.
    beam = rv?.beam ?? paintBeam(rv ? rv.L : em * 2.6);
  if (rv) rv.go = true;
  // Its size on the card at the end, against that of its picture.
  const size1 = (SMALL * S * 2) / (pics.rays.w / 2),
    dust = stardust(em * 0.5),
    mote = paintGlow(em * 0.1, rv?.rgb ?? "255,240,208", 1),
    glint = paintGlint(em * 0.12, f.k * 1.5, rv?.tones),
    clock0 = rv?.t ?? 0,
    since0 = rv?.since ?? 0;
  travel(o, { peak: 1.1, up: 0.05, turn: 1.6, at: 0.66 });
  const rig = (f.cv.rig = { f, pics, size1, x: 0, y: 0, done: false });
  let owed = 0;
  // On until the colour step takes over.
  frames(f.cv, delay + ms + 1500, (t0, dt, sec) => {
    if (rig.done) return;
    const t = Math.max(0, t0 - delay),
      e = easeInOut(span(t, 0, ms * 0.82)),
      sway = Math.sin(Math.PI * e),
      clock = clock0 + t0,
      px = sway * em * 0.16 + Math.sin(t / 300) * em * 0.015 * e,
      py = lerp((-high * q) / ky, perch, e) + Math.sin(t / 340) * em * 0.02 * e;
    rig.x = px;
    rig.y = py;
    rig.t = clock;
    rig.since = since0 + t0;
    f.wipe();
    // The beam draws in to the number and lets go of it once that is in its place.
    const hold = 1 - smooth(span(t, ms * 0.62, ms * 1.02)),
      s = q / ky,
      wide = lerp((s * ky) / kx, 0.74 * s, e) * (rv?.wide ?? 1);
    putAt(g, beam, px, py, {
      a: -px / (em * 1.5) / 2,
      sx: wide,
      sy: s * lerp(1, 0.86, e),
      o: hold * lerp(1, 0.8, e),
    });
    // A painted number (starDigits.js) comes along as it is.
    if (rv?.figures) {
      g.save();
      g.scale(em / rv.figures.F, em / rv.figures.F);
      rv.figures.draw(g, since0 + t0);
      g.restore();
    }
    g.globalCompositeOperation = "lighter";
    for (owed += sec * 70 * Math.min(1, sway * 1.5 + 0.12); owed > 1; owed--) {
      const big = Math.random() < 0.16;
      dust.add({
        x: px + rnd(-1, 1) * em * 0.12,
        y: py + rnd(-0.6, 1) * em * 0.14,
        vx: rnd(-0.35, 0.35) * em,
        vy: rnd(0.1, 1.1) * em,
        s: em * (big ? rnd(0.05, 0.1) : rnd(0.012, 0.03)),
        p: big ? glint : mote,
        life: rnd(0.4, 1.1),
      });
    }
    dust.step(g, sec);
    // The same star, seen in the scale the card has now.
    const now = lerp(q / ky, size1, e) * (1 + 0.12 * sway);
    g.save();
    g.translate(px, py);
    g.scale(lerp(ky / kx, 1, e), 1);
    drawStar(g, pics, 0, 0, now, clock, 1);
    g.restore();
    g.globalCompositeOperation = "source-over";
  });
}
// The night gives way to the room again.
const exit = (scene, ms) =>
  scene.animate(
    [
      { opacity: 1 },
      { opacity: 0.86, offset: 0.3, easing: "ease-in-out" },
      { opacity: 0 },
    ],
    { duration: ms * 0.9, fill: "forwards" },
  );

const ROUND = 860, // once round the number
  LAG = 1.5, // how far the light near the middle is behind, in radians
  SOFT = 0.75, // how far its front fades out, and its start fades in
  CLOSE = 200; // the last of it closes in
async function color({ card, number, layer, band, n = 1 }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas")].find((c) => c.rig),
    rig = old?.rig;
  if (rig) rig.done = true;
  const f = rig?.f ?? field(card, number, { pad: PAD, k: sharp() }),
    { g, w, h, em, corner, k } = f,
    S = em * 0.53,
    pics = rig?.pics ?? {
      rays: paintRays(S, k),
      hairs: paintHairs(S, k),
      core: paintCore(S, k),
    },
    size1 = rig?.size1 ?? SMALL,
    x0 = rig?.x ?? 0,
    y0 = rig?.y ?? em * PERCH,
    pale = rgbOf(tone(band, 0.55)),
    halo = paintGlow(em * 0.5, rgbOf(tone(band, 0)), 1),
    trail = paintGlow(em * 0.2, rgbOf(tone(band, 0.12)), 1),
    mote = paintGlow(em * 0.1, pale, 1),
    glint = paintGlint(em * 0.12, k * 1.5),
    dust = stardust(em * 0.9),
    // Closer in a row of cards, to keep off the next one and the edge of the stage.
    room = em * (n > 1 ? 0.18 : 0.36),
    RX = w / 2 + room,
    RY = h / 2 + room,
    far = Math.hypot(w, h) * 0.56;
  // The light it leaves: strands that follow the swirl, some lighter and some deeper.
  const silk = pic(w, h, w / 2, h / 2, k, (p) => {
    p.fillStyle = band;
    p.fillRect(-w / 2, -h / 2, w, h);
    p.lineCap = "round";
    for (let i = 0; i < 90; i++) {
      const a = rnd(0, TAU),
        r0 = rnd(0.05, 0.6),
        r1 = r0 + rnd(0.2, 0.5);
      p.strokeStyle = tone(
        band,
        i % 3 ? rnd(0.2, 0.5) : -0.25,
        rnd(0.08, 0.26),
      );
      p.lineWidth = em * rnd(0.01, 0.07);
      p.beginPath();
      for (let j = 0; j <= 14; j++) {
        const u = lerp(r0, r1, j / 14),
          b = a + LAG * u;
        p.lineTo(Math.cos(b) * u * far, Math.sin(b) * u * far * 0.72);
      }
      p.stroke();
    }
    for (let i = 0; i < 70; i++) {
      const r = em * rnd(0.006, 0.02);
      p.fillStyle = tone(band, 0.8, rnd(0.3, 0.8));
      p.beginPath();
      p.arc(rnd(-0.5, 0.5) * w, rnd(-0.5, 0.5) * h, r, 0, TAU);
      p.fill();
    }
  });
  /** What the light has swept: from the arm it started as to the arm it is, less `soft`. */
  const swept = (a, soft) => {
    const arm = (from, u) => from - LAG * (1 - u),
      a0 = UP + soft,
      a1 = a - soft;
    g.beginPath();
    for (let j = 0; j <= 14; j++) {
      const b = arm(a0, j / 14);
      g.lineTo((Math.cos(b) * far * j) / 14, (Math.sin(b) * far * j) / 14);
    }
    for (let b = a0; b < a1; b += 0.12)
      g.lineTo(Math.cos(b) * far, Math.sin(b) * far);
    for (let j = 14; j >= 0; j--) {
      const b = arm(a1, j / 14);
      g.lineTo((Math.cos(b) * far * j) / 14, (Math.sin(b) * far * j) / 14);
    }
  };

  const full = ROUND + CLOSE,
    end = full + 320;
  const shown = new Promise((r) => setTimeout(r, full - 40)).then(() =>
    settle(layer, 200),
  );
  const at = (t) => {
    // It leans away for a moment, then goes; quickest at the foot.
    const q = clamp(t / ROUND, 0, 1),
      a = UP + TAU * lerp(easeInOut(q), q, 0.45),
      on = smooth(span(t, 0, 170));
    return [lerp(x0, Math.cos(a) * RX, on), lerp(y0, Math.sin(a) * RY, on), a];
  };
  let [lx, ly] = at(0),
    owed = 0;
  await frames(f.cv, end, (t, dt, sec) => {
    f.wipe();
    const [x, y, a] = at(t),
      close = easeOut(span(t, ROUND, full)),
      edge = a + close * SOFT * 2.2,
      done = smooth(span(t, full - 120, full));
    // The light behind it.
    g.save();
    if (done > 0) {
      cardPath(g, w, h, corner);
      g.shadowColor = `rgba(6,31,26,${0.42 * done})`;
      g.shadowBlur = em * 0.16 * k;
      g.shadowOffsetY = em * 0.06 * k;
      g.globalAlpha = done;
      g.fillStyle = band;
      g.fill();
      g.shadowColor = "transparent";
      g.globalAlpha = 1;
    }
    cardPath(g, w, h, corner);
    g.clip();
    for (let j = 0; j < 18; j++) {
      const soft = (SOFT * j) / 17;
      if (edge - UP <= soft * 2) break;
      g.save();
      swept(edge, soft);
      g.clip();
      g.globalAlpha = 0.17;
      g.drawImage(silk.cv, -w / 2, -h / 2, w, h);
      g.restore();
    }
    // Its front is the brightest.
    if (close < 1) {
      g.globalCompositeOperation = "lighter";
      for (let j = 1; j <= 12; j++) {
        const u = j / 12,
          b = edge - 0.3 - LAG * (1 - u),
          r = em * (0.12 + 0.2 * u);
        g.globalAlpha = 0.3 * (1 - close) * smooth(span(t, 60, 260));
        g.drawImage(
          mote.cv,
          Math.cos(b) * u * far - r,
          Math.sin(b) * u * far - r,
          r * 2,
          r * 2,
        );
      }
    }
    g.restore();
    // The constellation fills up with white as the colour comes, until the card's own number
    // is there.
    const figures = rig?.pics.figures;
    if (figures) {
      g.save();
      g.scale(em / figures.F, em / figures.F);
      figures.draw(g, rig.since + t, 1 - smooth(span(t, 0, ROUND * 0.6)));
      g.restore();
    }

    g.globalCompositeOperation = "lighter";
    // The tail along its way.
    const fade = 1 - smooth(span(t, ROUND - 60, full));
    for (let i = Math.min(44, Math.floor(t / 9)); i > 0; i--) {
      const [tx, ty] = at(Math.max(0, t - i * 9)),
        q = 1 - i / 45,
        r = em * (0.05 + 0.2 * q);
      if (Math.hypot(tx - x, ty - y) < 1) continue;
      g.globalAlpha = 0.34 * q ** 1.3 * fade;
      g.drawImage(trail.cv, tx - r, ty - r, r * 2, r * 2);
    }
    for (
      owed += Math.min(12, Math.hypot(x - lx, y - ly) / (em * 0.024));
      owed > 1;
      owed--
    ) {
      const b = Math.random(),
        big = Math.random() < 0.16;
      dust.add({
        x: lerp(lx, x, b) + rnd(-1, 1) * em * 0.07,
        y: lerp(ly, y, b) + rnd(-1, 1) * em * 0.07,
        vx: (x - lx) * rnd(0, 9) + rnd(-1, 1) * em * 0.35,
        vy: (y - ly) * rnd(0, 9) + rnd(-1, 1) * em * 0.35,
        s: em * (big ? rnd(0.06, 0.13) : rnd(0.014, 0.036)),
        p: big ? glint : mote,
        life: rnd(0.35, 0.95),
      });
    }
    [lx, ly] = [x, y];
    dust.step(g, sec, 1 - span(t, end - 200, end));
    // Home again above the card, it gives a last flash and is gone.
    const rest = span(t, ROUND - 80, end - 40),
      size =
        size1 *
        lerp(1, 0.86, smooth(span(t, 0, 240))) *
        (1 +
          0.55 * Math.sin(Math.PI * Math.min(1, rest * 1.7)) * (rest < 0.6)) *
        (1 - smooth(span(rest, 0.35, 1))),
      seen = rig ? 1 : span(t, 0, 140);
    putAt(g, halo, x, y, { sx: 1.3, o: 0.6 * seen * (1 - rest) });
    if (size > 0.01)
      drawStar(g, pics, x, y, size, (rig?.t ?? 0) + t, seen * (1 - rest ** 3));
    g.globalCompositeOperation = "source-over";
  });
  f.cv.remove();
  await shown;
}

/* ---------- the celebration ---------- */

const ringOf = (n, f) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + UP,
      r = f(i);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
/** Shapes of the constellations, -1 to 1 each way: lines through stars. */
const SHAPES = {
  tree: [
    [
      [0, -1],
      [0.36, -0.42],
      [0.17, -0.42],
      [0.56, 0.12],
      [0.28, 0.12],
      [0.76, 0.66],
      [0.14, 0.66],
      [0.14, 0.98],
      [-0.14, 0.98],
      [-0.14, 0.66],
      [-0.76, 0.66],
      [-0.28, 0.12],
      [-0.56, 0.12],
      [-0.17, -0.42],
      [-0.36, -0.42],
      [0, -1],
    ],
  ],
  bell: [
    [
      [0, -0.95],
      [0.32, -0.72],
      [0.48, -0.2],
      [0.55, 0.3],
      [0.84, 0.6],
      [-0.84, 0.6],
      [-0.55, 0.3],
      [-0.48, -0.2],
      [-0.32, -0.72],
      [0, -0.95],
    ],
    [
      [-0.2, 0.6],
      [0, 0.92],
      [0.2, 0.6],
    ],
  ],
  star: [
    (() => {
      const p = ringOf(10, (i) => (i % 2 ? 0.42 : 1));
      return [...p, p[0]];
    })(),
  ],
  cane: [
    [
      [0.34, 1],
      [0.34, 0.45],
      [0.34, -0.1],
      [0.3, -0.6],
      [0.02, -0.94],
      [-0.36, -0.86],
      [-0.52, -0.46],
    ],
  ],
  gift: [
    [
      [-0.72, -0.18],
      [0, -0.18],
      [0.72, -0.18],
      [0.72, 0.9],
      [0, 0.9],
      [-0.72, 0.9],
      [-0.72, -0.18],
    ],
    [
      [0, 0.9],
      [0, -0.18],
      [-0.48, -0.42],
      [-0.4, -0.86],
      [0, -0.18],
      [0.4, -0.86],
      [0.48, -0.42],
      [0, -0.18],
    ],
  ],
  flake: ringOf(6, () => 1).map(([x, y], i, p) => {
    const [u, v] = p[(i + 1) % 6].map((q) => q * 0.3),
      [s, r] = p[(i + 5) % 6].map((q) => q * 0.3);
    return [
      [0, 0],
      [x * 0.5, y * 0.5],
      [x * 0.5 + u, y * 0.5 + v],
      [x * 0.5, y * 0.5],
      [x * 0.5 + s, y * 0.5 + r],
      [x * 0.5, y * 0.5],
      [x, y],
    ];
  }),
};

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    glint = paintGlint(H * 0.03, k * 1.5),
    tints = ["255,240,208", ...bands.map((b) => rgbOf(tone(b, 0.4)))],
    dots = tints.map((c) => paintGlow(H * 0.03, c, 1)),
    mid = cards.reduce((q, c) => [q[0] + c.x, q[1] + c.y], [0, 0]);
  const cx = mid[0] / cards.length,
    cy = mid[1] / cards.length,
    reach = Math.hypot(W, H) * 0.6;
  // The night, deepest round the cards and thin at the edges of the stage.
  const night = pic(W, H, 0, 0, 0.5, (p) => {
    p.fillStyle = rad(p, cx, cy, 0, cx, cy, reach, [
      [0, "rgba(14,44,66,.9)"],
      [0.55, "rgba(8,28,40,.86)"],
      [1, "rgba(5,20,26,.8)"],
    ]);
    p.fillRect(0, 0, W, H);
    // It leaves the holly on the corners of the cards alone.
    p.globalCompositeOperation = "destination-out";
    for (const c of cards)
      for (const m of [-1, 1]) {
        const e = c.h / 1.33;
        p.save();
        p.translate(
          c.x + m * (c.w / 2 - e * 0.12),
          c.y + m * (c.h / 2 - e * 0.02),
        );
        p.rotate(-0.4);
        p.scale(1, 0.72);
        p.fillStyle = rad(p, 0, 0, e * 0.24, 0, 0, e * 0.36, [
          [0, "rgba(0,0,0,1)"],
          [1, "rgba(0,0,0,0)"],
        ]);
        p.fillRect(-e, -e, e * 2, e * 2);
        p.restore();
      }
  });
  // A faint band of far stars across the sky, turning with it.
  const milky = pic(reach * 2, reach * 0.8, reach, reach * 0.4, 0.6, (p) => {
    for (let i = 0; i < 1100; i++) {
      const u = rnd(-1, 1),
        v = (rnd(-1, 1) + rnd(-1, 1) + rnd(-1, 1)) / 3,
        s = H * rnd(0.0008, 0.002);
      p.fillStyle = `rgba(${pick(["214,230,240", "255,240,208", "170,204,220"])},${rnd(0.15, 0.7)})`;
      p.fillRect(u * reach, v * reach * 0.36, s, s);
    }
    p.scale(1, 0.3);
    p.fillStyle = rad(p, 0, 0, 0, 0, 0, reach, [
      [0, "rgba(150,196,214,.16)"],
      [1, "rgba(150,196,214,0)"],
    ]);
    p.fillRect(-reach, -reach, reach * 2, reach * 2);
  });
  const sky = Array.from({ length: 170 }, (_, i) => ({
    a: rnd(0, TAU),
    r: Math.sqrt(rnd(0.03, 1)) * reach,
    s: H * (i < 34 ? rnd(0.012, 0.026) : rnd(0.0028, 0.0055)),
    p: i < 34 ? glint : dots[i % dots.length],
    ph: rnd(0, TAU),
    sp: rnd(2.5, 7),
  }));
  // A shooting star flying to the right, about 100 long.
  const meteors = tints.map((c) =>
    pic(112, 24, 100, 12, 3, (p) => {
      p.globalCompositeOperation = "lighter";
      for (const [len, wd, a] of [
        [98, 2, 0.9],
        [60, 4, 0.35],
      ]) {
        p.fillStyle = lin(p, -len, 0, 0, 0, [
          [0, `rgba(${c},0)`],
          [0.65, `rgba(${c},${a * 0.45})`],
          [1, `rgba(255,253,244,${a})`],
        ]);
        p.beginPath();
        p.moveTo(-len, 0);
        p.quadraticCurveTo(-len * 0.2, -wd * 0.7, 0, -wd * 0.6);
        p.arc(0, 0, wd * 0.6, UP, -UP);
        p.quadraticCurveTo(-len * 0.2, wd * 0.7, -len, 0);
        p.fill();
      }
      for (let i = 0; i < 4; i++)
        ray(p, (i * TAU) / 4, i % 2 ? 9 : 11, 1.1, 0.9);
    }),
  );
  const fall = Array.from({ length: 26 }, (_, i) => ({
      x: rnd(-0.1, 0.95) * W,
      y: rnd(-0.12, 0.55) * H,
      a: 0.42 + rnd(-0.06, 0.06),
      t0: i < 7 ? i * 40 : 120 + i * 58,
      ms: rnd(430, 680),
      go: rnd(0.55, 0.95) * H,
      s: rnd(0.6, 1.25),
      p: meteors[i % meteors.length],
      dust: 0,
    })),
    dust = stardust(H * 0.1);
  // Constellations wherever there is room beside the cards.
  const free = [
    [0.13, 0.3, 0.15],
    [0.87, 0.3, 0.15],
    [0.14, 0.74, 0.14],
    [0.86, 0.74, 0.14],
    [0.36, 0.17, 0.085],
    [0.64, 0.17, 0.085],
    [0.37, 0.87, 0.085],
    [0.63, 0.87, 0.085],
  ].filter(([x, y, s]) =>
    cards.every(
      (c) =>
        Math.abs(x * W - c.x) > c.w / 2 + s * H * 0.9 ||
        Math.abs(y * H - c.y) > c.h / 2 + s * H * 1.05,
    ),
  );
  const names = [
      "tree",
      "bell",
      "gift",
      "star",
      "flake",
      "cane",
      "star",
      "tree",
    ],
    signs = free.map(([x, y, s], i) => {
      let long = 0;
      const lines = SHAPES[names[i]].map((pts) =>
        pts.map(([u, v], j) => {
          if (j) long += Math.hypot(u - pts[j - 1][0], v - pts[j - 1][1]);
          return [u * s * H, v * s * H, long];
        }),
      );
      return {
        x: x * W,
        y: y * H,
        lines,
        long,
        t0: 90 + i * 65,
        a: rnd(-0.1, 0.1),
        c: i % tints.length,
        s,
      };
    });
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const dark = smooth(span(t, 0, 280)) * out,
      turn = t * 0.00006;
    g.globalAlpha = dark;
    g.drawImage(night.cv, 0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    putAt(g, milky, cx, cy, { a: -0.5 + turn, o: 0.8 });
    for (const s of sky) {
      const tw = 0.5 + 0.5 * Math.sin((t / 1000) * s.sp + s.ph),
        x = cx + Math.cos(s.a + turn) * s.r,
        y = cy + Math.sin(s.a + turn) * s.r,
        r = s.s * (0.75 + 0.5 * tw);
      g.globalAlpha = dark * (0.35 + 0.65 * tw * tw);
      g.drawImage(s.p.cv, x - r, y - r, r * 2, r * 2);
    }
    // A line runs from star to star, and each lights up as it is reached.
    for (const n of signs) {
      const q = easeOut(span(t, n.t0, n.t0 + 640)) * n.long;
      if (q <= 0) continue;
      g.save();
      g.translate(n.x, n.y);
      g.rotate(n.a + turn * 1.6);
      for (const [lw, a] of [
        [0.014, 0.16],
        [0.0036, 0.85],
      ]) {
        g.globalAlpha = out * a;
        g.strokeStyle = `rgb(${tints[n.c]})`;
        g.lineWidth = H * lw;
        g.lineJoin = "round";
        g.beginPath();
        for (const pts of n.lines)
          pts.forEach(([x, y, d], i) => {
            if (!i) return d <= q && g.moveTo(x, y);
            const [px, py, pd] = pts[i - 1];
            if (pd >= q) return;
            const u = Math.min(1, (q - pd) / (d - pd || 1));
            g.lineTo(lerp(px, x, u), lerp(py, y, u));
          });
        g.stroke();
      }
      for (const pts of n.lines)
        for (const [x, y, d] of pts) {
          if (d > q) continue;
          const born = Math.min(1, (q - d) * 1.6),
            r =
              n.s *
              H *
              (0.19 + 0.18 * (1 - born) + 0.03 * Math.sin(t / 130 + d * 5));
          g.globalAlpha = out * 0.95;
          g.drawImage(glint.cv, x - r, y - r, r * 2, r * 2);
          g.globalAlpha = out * 0.4;
          g.drawImage(dots[n.c].cv, x - r, y - r, r * 2, r * 2);
        }
      g.restore();
    }
    for (const m of fall) {
      const q = (t - m.t0) / m.ms;
      if (q <= 0 || q >= 1) continue;
      const d = m.go * (0.35 * q + 0.65 * q * q),
        x = m.x + Math.cos(m.a) * d,
        y = m.y + Math.sin(m.a) * d,
        long = Math.sin(Math.PI * Math.min(1, q * 1.1 + 0.05));
      putAt(g, m.p, x, y, {
        a: m.a,
        sx: H * 0.0037 * m.s * (0.4 + long),
        sy: H * 0.0032 * m.s,
        o: out * smooth(clamp(q * 6, 0, 1)) * smooth(clamp((1 - q) * 4, 0, 1)),
      });
      for (m.dust += dt; m.dust > 26; m.dust -= 26)
        dust.add({
          x: x + rnd(-1, 1) * H * 0.004,
          y: y + rnd(-1, 1) * H * 0.004,
          vx: rnd(0, 0.16) * H,
          vy: rnd(-0.02, 0.1) * H,
          s: H * (Math.random() < 0.2 ? rnd(0.008, 0.016) : rnd(0.002, 0.005)),
          p: Math.random() < 0.3 ? glint : pick(dots),
          life: rnd(0.3, 0.8),
        });
    }
    dust.step(g, sec, out);
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
