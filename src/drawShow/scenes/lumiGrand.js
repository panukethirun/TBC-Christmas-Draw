// The grand draw: Lumi builds a palace of ice. The last result dissolves into snow, which whirls
// down on a night plain, and in the whirl of light she stands with her arms wide and her cape
// spread. She sweeps her arm, and ice flowers open where she points. We come up to her as she
// gathers the light before a great flake, and closer still as she throws it, one arm over her
// head. Then we fly after it over the frozen land, crystals springing up along its way.
// Then, without her, it falls out of the sky on the empty ice: the ground cracks with light, the
// palace rises past the top of the picture, we draw back until all of it is in sight, the flake
// on its highest tower lights up with the sky, and we go in to the front wall, where the number
// freezes figure by figure. The land stays behind the number and its colour, dimmed, and the
// celebration (lumiGrandReveal.js) goes on in it. The palace is in lumiPalace.js, all the light
// and crystal round it in lumiGlory.js; she herself is in lumiSprite.js, her light in
// lumiFrost.js, the plain in lumiPlain.js and what the ice is made of in lumiIce.js.
import { clamp, easeInOut, easeOut, paintGlow, pick, rnd, TAU } from "../paintKit.js";
import { SPAN, TALL, WALL } from "./lumiCastle.js";
import {
  crystal,
  faded,
  frostDust,
  iceBall,
  iceBurst,
  iceFigures,
  iceFlake,
  ICE_INK,
} from "./lumiIce.js";
import { iceGlory } from "./lumiGlory.js";
import { cluster, cracks, curtain, icePalace, PALACE, sigil } from "./lumiPalace.js";
import { HORIZON, plain } from "./lumiPlain.js";
import { ribbonOfLight } from "./lumiFrost.js";
import { FOOT, jointsAt, load, lumiAt, TALL as ART } from "./lumiSprite.js";
import {
  easeBack,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  smooth,
  span,
} from "./kit.js";

/** How long it takes, and in that time (ms): */
export const GRAND_MS = 10000;
const COME = 950, // she appears in the whirl of light
  NEAR = 2440, // we go up to her
  TURN = 3800, // she swings round
  THROW = 3960, // the light leaves her hand
  FLY = 4640, // from her to the flight over the land
  FALL = 5600, // from the flight to the empty plain
  HIT = 5880, // the light strikes the ground
  BUILT = 7560, // the palace stands
  STAR = 7500, // the flake on the highest tower lights up
  GO_IN = [8380, 9260], // we go in to the front wall
  FIGURES = [8640, 9220], // the first and the last figure freeze
  FREEZE = 260;
/** How dark the land is behind the number and its colour. */
export const DIM = 0.66;

const TINTS = ["70,225,215", "110,140,255", "170,125,255"];
/** Draws with colours that add up to light. */
const lit = (g, f) => {
  g.save();
  g.globalCompositeOperation = "lighter";
  f();
  g.restore();
};
const curve = (u, a, b, e, d) => {
  const v = 1 - u;
  return [0, 1].map(
    (i) =>
      v ** 3 * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * e[i] + u ** 3 * d[i],
  );
};
const ring = (g, x, y, r, w, o, flat = 1) =>
  lit(g, () => {
    g.translate(x, y);
    g.scale(1, flat);
    g.globalAlpha = o;
    g.strokeStyle = "#c9f2ff";
    g.lineWidth = w;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();
  });

/**
 * Flakes of ice that go off in the sky like fireworks. list: [when, x, y, size] each, and may be
 * added to; those that are over are taken out of it. The function it gives draws the others.
 * solid(i): whether the i-th covers what is behind it instead of adding its light to it.
 */
export function iceFireworks(list, flakes, solid = () => false) {
  const nth = new Map();
  let n = 0;
  return (g, t, add, { o = 1, tint } = {}) => {
    for (const one of [...list]) {
      const [at, x, y, s] = one,
        u = span(t, at, at + 1150);
      if (!u) continue;
      if (u >= 1) {
        list.splice(list.indexOf(one), 1);
        nth.delete(one);
        continue;
      }
      if (!nth.has(one)) {
        nth.set(one, n);
        add(x, y, s, n++);
      }
      const i = nth.get(one),
        out = easeOut(Math.min(1, u * 2.1));
      lit(g, () => {
        // A colour whose light would turn white on the blue lies over it instead.
        if (solid(i)) g.globalCompositeOperation = "source-over";
        putAt(g, flakes[i % flakes.length], x, y + u * u * s * 0.25, {
          a: i + u * 0.5,
          sx: s * (0.12 + 0.88 * out),
          // One that covers the sky stays whole for longer: half faded, its colour is muddy.
          o: (solid(i) ? 2.6 * (1 - u) : (1 - u) ** 1.3 * 1.2) * o,
        });
        g.globalAlpha = (1 - u) ** 2 * 0.8 * o;
        g.strokeStyle = tint?.(i) ?? ["#bff1ff", "#c9c2ff"][i % 2];
        g.lineCap = "round";
        g.lineWidth = Math.max(1, s * 0.011 * (1 - u));
        g.beginPath();
        // Rays between the arms, running outwards.
        for (let j = 0; j < 24; j++) {
          const a = i + (j / 24) * TAU,
            r1 = s * out * (j % 2 ? 1.12 : 0.86),
            r0 = r1 * lerp(0.35, 0.92, u);
          g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
          g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
        }
        g.stroke();
      });
    }
  };
}

/** Northern light over the whole sky, swaying; bright from 0 to about 1. */
export function lights(g, sky, W, H, t, bright, sy = 1.02) {
  lit(g, () => {
    for (const [m, v, y] of [[1, 900, 0], [-1, 1250, -0.05]])
      putAt(g, sky, W / 2 + Math.sin(t / v) * W * 0.07 * m, H * y - H * 0.05, {
        sx: m * (1 + 0.05 * Math.sin(t / 1100 + m)),
        sy,
        o: bright * (m > 0 ? 1 : 0.7),
      });
  });
}
/** The pillar of light standing on x, y. */
export function pillar(g, H, x, y, w, o) {
  if (o <= 0) return;
  lit(g, () => {
    for (const [q, a] of [[2.6, 0.1], [1.3, 0.2], [0.42, 0.7]]) {
      g.fillStyle = lin(g, x - w * q, 0, x + w * q, 0, [
        [0, "rgba(130,190,255,0)"],
        [0.5, `rgba(214,244,255,${a * o})`],
        [1, "rgba(130,190,255,0)"],
      ]);
      g.fillRect(x - w * q, y - H * 1.4, w * q * 2, H * 1.4);
    }
  });
}
/** The palace and its light in the ice under it; its foot in the middle at 0, 0. */
export function onIce(g, palace, q, o) {
  g.save();
  g.scale(1, -0.3);
  palace.draw(g, 0, 0, q, { ...o, star: 0, o: 0.3 });
  g.restore();
}
/** What the last scene was painted with, for the celebration to go on in the same picture. */
let set = null;
export const lastSet = (W, H) => (set && Math.abs(set.W - W) < 2 && Math.abs(set.H - H) < 2 ? set : null);
export const newSet = (W, H, k) => {
  const Z = Math.min((W * 0.86) / SPAN, (H * 0.85) / TALL);
  const palace = icePalace(Z, k);
  return (set = {
    W,
    H,
    Z,
    t: GRAND_MS,
    land: plain(W, H, k),
    palace,
    glory: iceGlory(W, H, Z, k, palace),
    wheel: null,
    sky: null,
    makeSky: () => curtain(W * 1.5, H * 0.72, k, TINTS),
    root: null,
  });
};

export async function scene(c) {
  const { W, H, D, text } = c;
  // On the first draw of the day the type is not there yet, and the figures are cut from it.
  const font = "800 90px Manrope";
  if (!document.fonts.check(font, text))
    await Promise.race([document.fonts.load(font, text), c.wait(250)]);
  // Normally there already (prepareSpecial in engine.js); otherwise she comes when she is.
  void load();
  const { root, k, live } = layer(c),
    pace = D / GRAND_MS;

  const props = newSet(W, H, k),
    { Z, land, palace, glory } = props,
    CX = W * 0.5,
    GY = H * 0.885,
    HOR = H * HORIZON,
    F = Math.min(
      c.fit(W * 0.5),
      (WALL.half * Z * 1.74) / (0.64 * text.length),
      WALL.top * Z * 0.92,
    ),
    NY = -WALL.side * Z * 0.56,
    LARGE = H * 1.32;
  const back = live(),
    num = number(
      c,
      root,
      CX,
      GY + NY,
      F,
      `padding:0;line-height:1.1;letter-spacing:0;${ICE_INK};opacity:0`,
    ),
    front = live();
  c.final(num);
  props.root = root;
  const rv = (num.rv = { go: false });

  const her = { z: LARGE / 446 },
    ballR = 24 * her.z,
    ball = iceBall(ballR, k),
    shine = paintGlow(H * 0.12, "150,215,255", 1),
    burst = iceBurst(H * 0.3, k),
    wheel = (props.wheel = sigil(H * 0.46, k)),
    flakes = [0.034, 0.022, 0.014].map((r) => iceFlake(r * H, k, 0.25)),
    shard = pic(H * 0.03, H * 0.1, H * 0.015, H * 0.09, k, (g) =>
      crystal(g, H * 0.08, H * 0.022),
    ),
    dust = frostDust(H), // on the picture
    grit = frostDust(H); // on the plain, and moves with it
  // Painted one at a time while the first shot runs, or when they are needed.
  const later = {
      clusters: () => [0.62, 0.5, 0.42, 0.55].map((l) => cluster(l * H, k)),
      veins: () => cracks(W * 0.62, 0.2, k),
      sky: () => (props.sky = props.makeSky()),
      bang: () => iceFlake(H * 0.16, k, 0.35),
      figures: () => iceFigures(num, k),
    },
    had = {},
    get = (name) => (had[name] ??= later[name]());
  glory.parts.forEach((part, i) => (later[`glory${i}`] = part));
  let cols;

  /** Where every figure stands in the picture of all of them. */
  const columns = () => {
    const figures = get("figures"),
      nb = num.getBoundingClientRect(),
      q = document.createRange(),
      mids = [...text].map((_, i) => {
        q.setStart(num.firstChild, i);
        q.setEnd(num.firstChild, i + 1);
        const b = q.getBoundingClientRect();
        return (
          ((b.left + b.right) / 2 - (nb.left + nb.right) / 2) *
          (num.offsetWidth / nb.width)
        );
      });
    return mids.map((x, i) => ({
      x,
      l: i ? (mids[i - 1] + x) / 2 : -figures.ox,
      r: i < mids.length - 1 ? (x + mids[i + 1]) / 2 : figures.w - figures.ox,
      at: lerp(...FIGURES, mids.length > 1 ? i / (mids.length - 1) : 0.4),
      hit: false,
    }));
  };

  let gone = 0,
    frame = 0,
    thrown = false,
    struck = false,
    lighted = false,
    hand = [W * 0.55, H * 0.35];

  /* ---------- the first shot: up to her, and the light leaves her hand ---------- */
  const orbit = Array.from({ length: 18 }, (_, i) => ({
    a: (i / 18) * TAU,
    r: rnd(0.86, 1.12),
    y: rnd(-0.1, 0.1),
    s: rnd(0.55, 1.15),
    v: rnd(0.85, 1.15),
  }));
  const past = (s) => [
    ...curve(
      s,
      hand,
      [hand[0] + W * 0.12, hand[1] - H * 0.34],
      [W * 0.93, H * 0.78],
      [W * 1.24, H * 0.06],
    ),
    1,
  ];
  // The snow the last result dissolves into, and the ice flowers round her.
  const whirl = Array.from({ length: 150 }, (_, i) => ({
      x: rnd(-0.2, 0.2) * W,
      y: rnd(-0.17, 0.17) * H,
      at: rnd(80, 620),
      dur: rnd(850, 1250),
      a: rnd(2.6, 4.4) * TAU * 0.5,
      s: i % 5 ? 0 : 1 + (i % 3),
      c: ["#ffffff", "#bfeaff", "#c9c2ff"][i % 3],
      r: rnd(0.0018, 0.0046) * H,
    })),
    flowers = [
      [-0.3, 0.02, 0.5, 0], [0.31, 0.015, 0.56, 1], [-0.5, -0.035, 0.42, 2], [0.52, -0.03, 0.46, 3],
      [-0.75, 0.05, 0.75, 1], [0.78, 0.045, 0.8, 0], [-1.02, -0.02, 0.6, 3], [1.05, -0.02, 0.62, 2],
    ];
  /** Every part of the last round goes out as the snow takes it. */
  const fade = (selector, o) => {
    const e = root.closest(".draw-display")?.querySelector(selector);
    if (e) e.style.opacity = o;
  };
  // Where the ball of light is, in px of the drawings: between her hands, and from there it
  // goes with the hand that throws it.
  const BALL = [
      [2740, 650, 470], [2850, 672, 440], [3000, 676, 392], [3280, 676, 388], [3400, 676, 462],
      [3500, 562, 478], [3620, 566, 508],
    ],
    spot = (t) => {
      let i = 0;
      while (i < BALL.length - 2 && t >= BALL[i + 1][0]) i++;
      const [a, b] = [BALL[i], BALL[i + 1]],
        u = smooth(span(t, a[0], b[0])),
        p = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)],
        go = smooth(span(t, 3610, 3730));
      if (go) {
        const [x, y] = jointsAt(t).fb;
        [p[0], p[1]] = [lerp(p[0], x + 44, go), lerp(p[1], y - 8, go)];
      }
      return [p[0] - FOOT[0], p[1] - FOOT[1]];
    };
  // Glints on her cape and her dress: where between shoulder and hem, and when.
  const glints = Array.from({ length: 46 }, (_, i) => ({
    s: i % 3,
    u: rnd(0.1, 1),
    v: rnd(-1, 1),
    at: rnd(0, 900),
    z: i % 6 ? rnd(0.25, 0.6) : rnd(0.8, 1.2),
  }));
  const close = (g, f, t, dt, real) => {
    const turn = easeInOut(span(t, 3340, THROW)),
      kick = t > THROW ? Math.exp(-(t - THROW) / 170) : 0,
      // Up to her while she gathers the light, and closer still as she throws it: from the hand
      // over her head to her waist, with the light going off in the other half of the picture.
      near = easeInOut(span(t, 2440, 3240)),
      into = easeInOut(span(t, 3560, 4010)),
      bones = jointsAt(t),
      drive = easeOut(span(t, THROW - 90, THROW + 260)),
      s =
        Math.exp(lerp(Math.log(lerp(0.44, 0.5, smooth(span(t, 300, 1900)))), Math.log(0.86), near)) *
        Math.exp(Math.log(1.5) * into) *
        (1 + 0.05 * span(t, THROW, FLY)),
      tallNow = LARGE * s,
      unit = tallNow / ART,
      z = 1 + 0.6 * near + 0.5 * into + 0.06 * span(t, THROW, FLY),
      hor = H * (0.74 + 0.06 * near + 0.06 * into),
      from = lerp(W * 0.5, W * 0.46, smooth(span(t, 1700, 2380))) - turn * W * 0.05 +
        // At first she stands in the middle.
        80 * ((LARGE * s) / ART) * (1 - smooth(span(t, 1700, 2380))),
      x = lerp(from, W * 0.33 + 41 * unit, into) + drive * W * 0.012 - kick * H * 0.02,
      feet = lerp(hor + H * lerp(0.365, 0.6, near) * s, H * 0.12 + 741 * unit, into),
      mid = x + (bones.hip[0] - FOOT[0]) * unit, // the middle of her
      chest = feet - tallNow * 0.68,
      here = span(t, COME - 40, COME + 260),
      // She squeezes the light small before she lets it go.
      tight = smooth(span(t, 3410, 3610)),
      grow = easeOut(span(t, 2730, 3180)),
      held = 1 - span(t, THROW - 30, THROW);
    putAt(g, land, W * 0.5 - W * (0.5 + 0.02 * near) * z, hor - H * HORIZON * z, { sx: z });
    lit(g, () =>
      putAt(g, get("sky"), W * (0.5 + 0.03 * Math.sin(t / 700)), hor - H * 0.68 * z, {
        sx: z,
        o: 0.5 * smooth(span(t, 500, TURN)),
      }),
    );

    f.save();
    f.translate(Math.sin(t / 11) * H * 0.008 * kick, Math.cos(t / 9) * H * 0.007 * kick);
    const open = easeBack(span(t, COME - 250, COME + 450)),
      off = easeOut(span(t, THROW, THROW + 420)),
      at = spot(t),
      X = x + at[0] * unit,
      Y = feet + at[1] * unit;
    lit(f, () => {
      f.save();
      f.translate(mid, feet);
      f.scale(1, 0.16);
      putAt(f, wheel, 0, 0, { a: t / 1500, sx: 2.1 * s * open, o: 0.8 * (1 - off) });
      f.restore();
      // The great flake opens behind her as the light catches.
      const up = easeBack(span(t, 2900, 3520));
      if (up > 0)
        putAt(f, wheel, mid, chest, {
          a: -t / 1300 - turn * 1.4,
          sx: s * up * 1.08 * (1 - 0.12 * tight + off * 1.1),
          o: 0.62 * (1 - off),
        });
      if (grow) putAt(f, shine, X, Y, { sx: 5 * s * grow, o: 0.32 * held });
    });

    // Ice flowers open where she points, and then all round her.
    const beds = get("clusters");
    flowers.forEach(([fx, fy, l, n]) => {
      const from = 2310 + Math.abs(fx) * 330 + (fx < 0 ? 130 : 0),
        u = span(t, from, from + 460);
      if (!u) return;
      const p = [mid + fx * W * s * 1.15, feet - H * 0.035 + fy * H * s * 2.2],
        size = { sx: 1.5 * l * s * (n % 2 ? -1 : 1) * lerp(0.5, 1, u), sy: 1.5 * l * s * easeBack(u) };
      putAt(f, beds[n], ...p, size);
      if (u < 1) {
        lit(f, () => putAt(f, beds[n], ...p, { ...size, o: 1 - u }));
        if (Math.random() < dt / 26)
          dust.add(p[0], p[1] - l * H * 0.4 * s * u, { v: 0.14, s: 1.2, up: 0.06 });
      }
    });
    // The whirl she unfolds in: two bands of light winding up round her.
    const wound = easeInOut(span(t, COME - 210, COME + 560)),
      unwound = smooth(span(t, COME + 480, 1980)) * 0.999,
      coil = (m) => (q) => {
        const a = m * (q * TAU * 2.1 - t / 400) + (m > 0 ? 0 : Math.PI),
          r = tallNow * (0.62 - 0.2 * q);
        return [
          mid + Math.cos(a) * r,
          feet - tallNow * 1.12 * q + Math.sin(a) * r * 0.24,
          Math.sin(a) > 0 && q < 0.6 ? 1 : 0,
        ];
      },
      coils = (side) => {
        if (t < 2030)
          for (const m of [1, -1])
            ribbonOfLight(f, coil(m), unwound, wound, tallNow * 0.042, t, { side, o: side ? 0.8 : 1 });
      };
    coils(0);
    const orbiting = t / 900 + 5.5 * span(t, 2960, THROW) ** 2.2,
      away = easeInOut(span(t, THROW - 20, THROW + 340)),
      splinters = (side) => {
        for (const p of orbit) {
          const a = p.a + orbiting * p.v,
            far = Math.sin(a);
          if (far > 0 !== side) continue;
          const u = span(t, 2900 + p.a * 60, 3260 + p.a * 60);
          if (!u) continue;
          const r = p.r * H * 0.56 * s * lerp(1.7, 1, easeOut(u));
          putAt(f, shard, mid + Math.cos(a) * r + away * W * (0.9 + p.s * 0.5), chest + (p.y + far * 0.2) * H * 0.62 * s - away * H * 0.1, {
            a: lerp(Math.cos(a) * 0.5 + 0.2, Math.PI / 2, away),
            sx: p.s * s * (1 + far * 0.35),
            o: u * (side ? 0.9 : 0.6),
          });
        }
      };
    splinters(false);
    // As she rises, frost sweeps round her from the raised hand under her to the other one.
    const loop = (m) => (q) => {
        const a = -1.66 - q * 4.5 - m * 0.25,
          z = 1 + m * 0.24;
        return [
          mid + Math.cos(a) * 400 * z * unit,
          feet - (400 + Math.sin(a) * -1 * 330 * z - m * 20) * unit,
          Math.sin(a) > 0.25 ? 1 : 0,
        ];
      },
      loops = (side) => {
        for (const m of [0, 1]) {
          const go = easeOut(span(t, 3730 + m * 90, 4120 + m * 120)),
            gone = 0.999 * smooth(span(t, 4120 + m * 60, FLY + 160 + m * 120));
          ribbonOfLight(f, loop(m), gone, go, H * (0.046 - m * 0.014), t, { side, o: m ? 0.75 : 1 });
        }
      };
    loops(0);

    const still = smooth(span(t, 2920, 3080)) * (1 - span(t, 3260, 3340)),
      cv = lumiAt(t, {
        real,
        wind: 0.55 + 0.35 * still + 0.9 * span(t, THROW, THROW + 160) * (1 - 0.5 * span(t, THROW + 200, FLY)),
        breath: 0.007 * Math.sin((t - 3000) / 110) * still,
        fit: unit * Math.hypot(f.getTransform().a, f.getTransform().b),
      });
    const stamp = (o) => {
      if (!cv) return;
      f.save();
      f.globalAlpha *= o;
      f.translate(x, feet);
      f.scale(unit, unit);
      f.drawImage(cv, -FOOT[0], -FOOT[1], 1500, 960);
      f.restore();
    };
    if (here) stamp(smooth(here));
    // Her cape and dress catch the light.
    if (here === 1)
      lit(f, () => {
        f.fillStyle = "#f2fbff";
        for (const p of glints) {
          const u = ((t + p.at) % 900) / 900,
            z = Math.sin(Math.PI * Math.min(1, u * 2.4)) * p.z * (t < THROW ? 1 : 0.8);
          if (z <= 0.02) continue;
          const [a, b, c, w] = [
              [bones.sa, bones.c1, bones.t1, 46],
              [bones.sb, bones.c2, bones.t2, 46],
              [bones.neck, bones.hip, [(bones.ka[0] + bones.kb[0]) / 2, bones.ka[1]], 26],
            ][p.s],
            v = p.u * 2,
            [m, n, q] = v < 1 ? [a, b, v] : [b, c, v - 1],
            X = x + (lerp(m[0], n[0], q) + p.v * w * p.u - FOOT[0]) * unit,
            Y = feet + (lerp(m[1], n[1], q) + p.v * 9 - FOOT[1]) * unit,
            r = 17 * z * unit,
            e = r * 0.1;
          f.globalAlpha = 0.95;
          poly(f, [[X, Y - r], [X + e, Y - e], [X + r, Y], [X + e, Y + e], [X, Y + r], [X - e, Y + e], [X - r, Y], [X - e, Y - e]]);
          f.fill();
        }
      });
    // She is still all light when she comes.
    const pale = here * (1 - smooth(span(t, COME + 40, COME + 330)));
    if (pale > 0) lit(f, () => stamp(pale));
    coils(1);
    loops(1);
    const flare = Math.sin(Math.PI * span(t, COME - 240, COME + 420));
    if (flare > 0)
      lit(f, () => {
        putAt(f, shine, mid, feet - tallNow * 0.4, { sx: 5 * s * flare, sy: 3.4 * flare, o: flare * 0.9 });
        putAt(f, burst, mid, feet - tallNow * 0.42, { a: t / 700, sx: 0.8 * flare, o: 0.6 * flare });
      });
    if (here && t < COME + 620)
      for (let i = 0; i < 2; i++)
        dust.add(mid + rnd(-0.16, 0.16) * tallNow, feet - rnd(0, 1) * tallNow, { v: 0.3, s: 1.5, c: pick(["#ffffff", "#9fe2ff", "#b7a8ff"]) });

    // From her fingertip to the ice.
    const tip = [x + (bones.fb[0] + 14 - FOOT[0]) * unit, feet + (bones.fb[1] - FOOT[1]) * unit],
      far = [x + (1330 - FOOT[0]) * unit, feet - 0.03 * H],
      trace = easeOut(span(t, 2250, 2410)),
      gone1 = smooth(span(t, 2390, 2650)) * 0.999;
    if (t > 2250 && t < 2650)
      ribbonOfLight(
        f,
        (q) => [...curve(q, tip, [tip[0] + 90 * unit, tip[1] + 20 * unit], [far[0] - 60 * unit, far[1] - 160 * unit], far), 1],
        gone1,
        trace,
        H * 0.03 * (s / 0.5),
        t,
        {},
      );

    // The way of the ball as she swings it forward.
    if (t > 3670 && t < THROW + 170)
      ribbonOfLight(
        f,
        (q) => {
          const [a, b] = spot(lerp(3620, THROW, q));
          return [x + a * unit, feet + b * unit - Math.sin(Math.PI * q) * H * 0.02, 1];
        },
        0.999 * smooth(span(t, 3780, THROW + 170)),
        span(t, 3620, THROW),
        H * 0.05,
        t,
        { o: 0.9 },
      );
    if (grow > 0 && held > 0) {
      const size = grow * (1 - 0.34 * tight) * (1 + 0.05 * Math.sin(t / 45)) * s * 1.02;
      lit(f, () => putAt(f, ball, X, Y, { sx: size * 1.6, o: (0.3 + 0.4 * tight) * held }));
      putAt(f, ball, X, Y, { sx: size, a: t / 900, o: Math.min(1, held * 2) });
      if (tight) lit(f, () => putAt(f, burst, X, Y, { a: t / 300, sx: 0.32 * tight * s, o: 0.75 * tight * held }));
    }
    // Snow drawn in from the whole picture, streaming between her hands.
    const pull = smooth(span(t, 2610, 2900)) * (1 - span(t, 3360, 3590));
    if (pull > 0)
      lit(f, () => {
        for (let i = 0; i < 60; i++) {
          f.fillStyle = ["#e8fbff", "#9fe2ff", "#c3b7ff"][i % 3];
          const u = (t / 640 + i * 0.137) % 1,
            r = (1 - u) ** 1.5 * H * 0.8 + ballR * 0.5 * s,
            a = i * 2.4 + u * 4.6;
          for (let j = 0; j < 5; j++) {
            const e = a - j * 0.045,
              R = r * (1 + j * 0.03);
            f.globalAlpha = Math.sin(Math.PI * u) * (0.9 - j * 0.17) * pull;
            f.beginPath();
            f.arc(X + Math.cos(e) * R, Y + Math.sin(e) * R * 0.72, H * (0.0044 - j * 0.0007), 0, TAU);
            f.fill();
          }
        }
      });
    splinters(true);

    if (t > THROW) {
      hand = [X, Y];
      if (!thrown) {
        thrown = true;
        for (let i = 0; i < 110; i++)
          dust.add(...hand, { v: 1.1, s: 1.5, vx: H * 0.3, c: pick(["#ffffff", "#9fe2ff", "#b7a8ff"]) });
      }
      const u = span(t, THROW, THROW + 170),
        out = easeOut(span(t, THROW, THROW + 230));
      lit(f, () => putAt(f, shine, ...hand, { sx: 5.5 * out, o: 0.45 }));
      ribbonOfLight(f, past, 0, out, H * 0.13, t, {});
      putAt(f, burst, ...hand, {
        a: t / 900 + (1 - easeOut(u)) * 1.2,
        sx: easeBack(u) * (1.2 + 0.05 * Math.sin(t / 40)) * (1 + 0.12 * span(t, THROW, FLY)),
      });
      for (const [d, w] of [[0, 0.007], [120, 0.005], [250, 0.004]]) {
        const q = span(t, THROW + d, THROW + d + 400);
        if (q > 0 && q < 1) ring(f, ...hand, H * 0.62 * easeOut(q), H * w * (1 - q) + 1, 1 - q);
      }
      if (Math.random() < dt / 7) {
        const p = past(rnd(0, 0.8));
        dust.add(p[0], p[1], { v: 0.25, s: 1.8, vx: H * 0.9, life: 420 });
      }
    }
    f.restore();
  };

  /** The last result turns to snow, which whirls down to where she comes. */
  const dissolve = (f, t) => {
    if (t > COME + 900) return;
    const X = W * 0.5,
      Y = H * 0.9;
    lit(f, () => {
      for (const p of whirl) {
        const u = span(t, p.at, p.at + p.dur);
        if (!u || u >= 1) continue;
        const q = easeInOut(u),
          a = p.a * q,
          r = 1 - q,
          wide = Math.sin(Math.PI * q) * W * 0.13,
          x = X + p.x * r + Math.cos(a + p.at) * wide,
          y = H * 0.5 + p.y * r + (Y - H * 0.5) * q ** 1.6 + Math.sin(a + p.at) * wide * 0.3,
          o = Math.min(1, u * 5, (1 - u) * 5);
        if (p.s) putAt(f, flakes[p.s - 1], x, y, { a, o });
        else {
          f.globalAlpha = o;
          f.fillStyle = p.c;
          f.beginPath();
          f.arc(x, y, p.r, 0, TAU);
          f.fill();
        }
      }
    });
  };

  /* ---------- the second shot: after the light, over the land ---------- */
  const FH = H * 0.6, // where the sky begins
    EYE = H * 0.34, // how high we fly
    SPEED = 6.2, // per second, in depths
    LEAD = 3.4; // how far ahead of us the light is
  const sway = (z) => Math.sin(z * 0.62) * W * 0.34 + Math.sin(z * 0.27 + 1) * W * 0.16;
  const stand = Array.from({ length: 58 }, (_, i) => {
    const z = 0.9 + i * 0.19 + rnd(-0.05, 0.05),
      m = i % 2 ? 1 : -1;
    return {
      z,
      x: sway(z) + m * (i % 5 === 4 ? rnd(1.4, 2.6) : rnd(0.3, 0.95)) * W,
      s: rnd(0.65, 1.35) * (i % 5 === 4 ? 1.7 : 1),
      n: i % 4,
      m: i % 3 ? 1 : -1,
    };
  }).sort((a, b) => b.z - a.z);
  const marks = Array.from({ length: 80 }, (_, i) => ({
    z: rnd(0, 6),
    x: rnd(-3, 3) * W,
    l: rnd(0.05, 0.16) * W,
    d: i % 3,
  }));
  const flight = (g, f, t, dt) => {
    const sec = (t - FLY) / 1000,
      u = span(t, FLY, FALL),
      us = sec * SPEED,
      side = sway(us + 1.1),
      turn = (sway(us + 1.8) - sway(us + 0.6)) / W,
      up = smooth(span(u, 0.7, 1)), // the light climbs, and we look after it
      hor = FH + H * 0.42 * up,
      on = (x, y, z) => [CX + (x - side) / z, hor + (EYE - y) / z];
    const tilt = (c) => {
      c.translate(CX, hor);
      c.rotate(-turn * 0.16);
      c.scale(1.1, 1.1);
      c.translate(-CX, -hor);
    };
    g.save();
    tilt(g);
    const z = 1.55 + 0.25 * u;
    putAt(g, land, CX - W * 0.5 * z - side * 0.05, hor - HOR * z, { sx: z });
    // Below the picture of the plain when we look up.
    lit(g, () =>
      putAt(g, get("sky"), CX - side * 0.08, hor - H * 1.05, { sx: 1.5, o: 0.75 }),
    );
    // The ice rushing by under us.
    for (const p of marks) {
      const d = ((((p.z - us) % 6) + 6) % 6) + 0.32,
        [x, y] = on(p.x + side, 0, d),
        l = p.l / d;
      if (y > H * 1.3) continue;
      g.fillStyle = p.d ? "rgba(214,238,255,.3)" : "rgba(26,46,130,.3)";
      g.globalAlpha = Math.min(1, (6.3 - d) / 2);
      const h = (EYE * 0.16) / d / d;
      poly(g, [[x - l, y], [x, y - h], [x + l, y], [x, y + h]]);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();

    f.save();
    tilt(f);
    // The way of the light: from its head far off to where it passes under us.
    const climb = (d) => EYE * (0.42 + 5.5 * up * span(d, 0.4, LEAD) ** 2);
    const way = (s) => {
      const d = lerp(LEAD * (1 + up * 0.4), 0.42, s ** 0.55);
      return [...on(sway(us + d) + Math.sin(d * 7 - t / 90) * W * 0.02, climb(d), d), 1];
    };
    const light = () => {
      ribbonOfLight(f, way, 0, 0.995, H * 0.07, t, {});
      const [x, y] = way(0);
      lit(f, () => {
        putAt(f, shine, x, y, { sx: 2.4, o: 0.9 });
        putAt(f, burst, x, y, { a: t / 160, sx: 0.34 + 0.05 * Math.sin(t / 30) });
      });
      for (let i = 0; i < 2; i++)
        dust.add(x, y, { v: 0.35, s: 1.4, c: pick(["#ffffff", "#8fdcff", "#b7a8ff"]) });
    };
    let shone = false;
    const all = get("clusters");
    for (const p of stand) {
      const d = p.z - us;
      if (d < LEAD && !shone) {
        shone = true;
        light();
      }
      if (d < 0.3 || d > LEAD + 1.2) continue;
      // It springs up as the light goes by.
      const q = span(LEAD + 0.5 - d, 0, 0.95);
      if (!q) continue;
      const [x, y] = on(p.x, 0, d),
        s = (p.s * 0.82) / d;
      if (x < -W * 0.6 || x > W * 1.6) continue;
      const size = { sx: s * p.m * lerp(0.5, 1, q), sy: s * easeBack(q) };
      size.o = Math.min(1, (d - 0.3) * 4);
      putAt(f, all[p.n], x, y, size);
      if (q < 1) lit(f, () => putAt(f, all[p.n], x, y, { ...size, o: (1 - q) * 0.9 }));
    }
    if (!shone) light();
    f.restore();
    // The wind past us.
    lit(f, () => {
      f.strokeStyle = "#dff5ff";
      f.lineCap = "round";
      for (let i = 0; i < 34; i++) {
        const v = (t / 420 + i * 0.618) % 1,
          a = i * 2.399,
          r0 = H * (0.25 + 1.1 * v ** 2),
          r1 = r0 + H * 0.2 * v;
        f.globalAlpha = 0.5 * v * (1 - v) * 2;
        f.lineWidth = H * 0.0035 * v + 0.4;
        f.beginPath();
        f.moveTo(CX + Math.cos(a) * r0 * 1.3, hor + Math.sin(a) * r0);
        f.lineTo(CX + Math.cos(a) * r1 * 1.3, hor + Math.sin(a) * r1);
        f.stroke();
      }
    });
  };

  /* ---------- the third shot: the palace ---------- */
  // How far off the whole of it is in sight, up to the flake on top.
  const FAR = Math.min(
      (HOR - H * 0.015) / (PALACE.tall * Z - (GY - HOR)),
      (W * 1.06) / (PALACE.wide * Z),
      0.9,
    ),
    TOP = palace.top;
  // Everything here is seen from the middle of its foot, y downwards.
  const R0 = SPAN * 0.5 * Z,
    TURNS = 3.25,
    AIR = 0.2;
  const spiral = (s) => {
    if (s < AIR)
      return [
        ...curve(
          s / AIR,
          [W * 0.5, -H * 1.5],
          [W * 0.32, -H * 0.8],
          [-W * 0.26, R0 * 0.1],
          [0, R0 * 0.1],
        ),
        1,
      ];
    const u = (s - AIR) / (1 - AIR),
      a = Math.PI / 2 - u * TURNS * TAU,
      r = R0 * (1 - u) ** 0.75 + H * 0.012;
    return [
      Math.cos(a) * r,
      -TOP * u ** 1.12 + Math.sin(a) * r * 0.1,
      Math.sin(a) >= 0 ? 1 : 0,
    ];
  };
  /** Two more run out over the ice, raise the ramparts, and arch up to the top. */
  const arch = (m) => (s) =>
    s < 0.45
      ? [
          m * PALACE.wide * 0.49 * Z * smooth(s / 0.45),
          Math.sin((s / 0.45) * Math.PI) * H * 0.05,
          1,
        ]
      : [
          ...curve(
            (s - 0.45) / 0.55,
            [m * PALACE.wide * 0.49 * Z, 0],
            [m * PALACE.wide * 0.6 * Z, -TOP * 0.5],
            [m * PALACE.wide * 0.3 * Z, -TOP * 1.12],
            [0, -TOP],
          ),
          0,
        ];
  const arches = [arch(-1), arch(1)];
  const bangs = [
    [STAR + 110, -0.36, -0.7, 0.16],
    [STAR + 210, 0.38, -0.76, 0.18],
    [STAR + 380, -0.6, -0.52, 0.13],
    [STAR + 470, 0.62, -0.5, 0.14],
    [STAR + 640, -0.22, -0.92, 0.12],
    [STAR + 720, 0.24, -0.9, 0.12],
    [STAR + 960, -0.5, -0.78, 0.14],
    [STAR + 1080, 0.52, -0.8, 0.15],
    [STAR + 40, -0.31, -0.84, 0.18],
    [STAR + 70, 0.32, -0.82, 0.18],
    [STAR + 300, -0.45, -0.88, 0.17],
    [STAR + 330, 0.46, -0.9, 0.17],
    [STAR + 560, -0.38, -0.62, 0.15],
    [STAR + 590, 0.4, -0.6, 0.15],
  ];
  let fireworks, whole;
  const wide = (g, f, t, dt) => {
    const s =
        t < GO_IN[0]
          ? lerp(1.6 - 0.06 * span(t, FALL, HIT), FAR, easeInOut(span(t, HIT + 160, BUILT - 40))) *
            (1 - 0.02 * span(t, BUILT - 40, GO_IN[0])) *
            // The picture jumps as the top lights up.
            (1 + 0.045 * span(t, STAR - 30, STAR + 40) * (1 - easeOut(span(t, STAR + 40, STAR + 620))))
          : lerp(FAR * 0.98, 1, easeInOut(span(t, ...GO_IN))),
      quake =
        t > HIT
          ? 1.3 * Math.exp(-(t - HIT) / 420) +
            0.16 * (1 - span(t, HIT, BUILT)) +
            (t > STAR ? 0.7 * Math.exp(-(t - STAR) / 260) : 0)
          : 0,
      dx = Math.sin(t / 13) * H * 0.012 * quake,
      dy = Math.cos(t / 10) * H * 0.01 * quake,
      base = HOR + (GY - HOR) * s,
      glow = smooth(span(t, STAR, STAR + 420)),
      built = span(t, HIT - 10, BUILT),
      // Less of it all as we go in to the number.
      calm = 1 - 0.45 * smooth(span(t, ...GO_IN));
    const world = (c) => {
      c.save();
      c.translate(CX + dx, base + dy);
      c.scale(s, s);
    };
    // The far mountains hardly move.
    const lz = 1 + 0.07 * s;
    putAt(g, land, CX - W * 0.5 * lz + dx * 0.4, HOR - HOR * lz + dy * 0.4, { sx: lz });
    // Dark until the flake lights up, and then the whole sky with it.
    g.fillStyle = `rgba(5,10,40,${0.42 * (1 - glow)})`;
    g.fillRect(0, 0, W, H);
    lights(g, get("sky"), W, H, t, 0.28 * built + 0.5 * glow, 1.02 + 0.1 * glow);

    world(g);
    const open = easeOut(span(t, HIT, HIT + 520));
    if (open) {
      const veins = get("veins");
      lit(g, () => {
        putAt(g, shine, 0, 0, { sx: 9 * open, sy: 1.7 * open, o: 0.5 });
        g.save();
        g.beginPath();
        g.ellipse(0, 0, W * 0.62 * open, W * 0.125 * open, 0, 0, TAU);
        g.clip();
        putAt(g, veins, 0, 0, {
          o: 0.16 + 0.84 * Math.exp(-Math.max(0, t - HIT - 250) / 450) + 0.04 * Math.sin(t / 130),
        });
        g.restore();
      });
    }
    glory.behind(g, t, glow, t - STAR, wheel, calm);
    glory.rise(g, t - HIT, built, get("clusters"), wheel);
    // Once it is built it no longer moves: it is one picture then, with its light in the ice.
    if (built === 1 && !whole) {
      const w = (PALACE.wide + 80) * Z,
        up = PALACE.tall * Z;
      whole = pic(w, up * 1.3, w / 2, up, k, (g) => {
        onIce(g, palace, 1, { t });
        palace.draw(g, 0, 0, 1, { t, star: 0 });
      });
    }
    if (built > 0 && !whole) onIce(g, palace, built, { t });
    pillar(
      g,
      H,
      0,
      -TOP,
      H * 0.05 * (1 + 0.12 * Math.sin(t / 70)) * easeBack(span(t, STAR, STAR + 300)),
      0.75 * glow * (1 - 0.45 * span(t, ...GO_IN)),
    );

    const head =
        t < HIT
          ? AIR * span(t, FALL + 30, HIT) ** 1.4
          : AIR + (1 - AIR) * smooth(span(t, HIT, BUILT - 60)),
      tail = smooth(span(t, HIT + 140, BUILT + 320)) * 0.999,
      thick = H * 0.026,
      heads = smooth(span(t, HIT + 120, BUILT)),
      tails = smooth(span(t, HIT + 520, BUILT + 380)) * 0.999;
    ribbonOfLight(g, spiral, tail, head, thick, t, { side: 0 });
    for (const w of arches) ribbonOfLight(g, w, tails, heads, thick * 0.8, t, { side: 0 });
    const crowned = span(t, STAR - 60, STAR + 300);
    if (whole) {
      putAt(g, whole, 0, 0);
      glory.shine(g, whole, glow * calm);
      glory.shimmer(g, whole, span(t, STAR - 20, STAR + 620));
      glory.shimmer(g, whole, span(t, STAR + 420, STAR + 1100));
      palace.flake(g, 0, 0, crowned, t);
    } else palace.draw(g, 0, 0, built, { t, star: crowned });
    for (const [x, y] of built > 0 && built < 1 ? palace.tips(built) : [])
      if (Math.random() < dt / 70)
        grit.add(x + rnd(-1, 1) * 14 * Z, y, { v: 0.16, up: 0.06, s: 1.2 });

    /* ----- the figures ----- */
    if (!rv.go) {
      const figures = get("figures");
      cols ??= columns();
      for (const d of cols) {
        const u = span(t, d.at, d.at + FREEZE);
        if (!u) continue;
        if (!d.hit) {
          d.hit = true;
          for (let i = 0; i < 40; i++)
            grit.add(d.x, NY, { v: 0.62, s: 1.5, up: 0.08 });
        }
        const z = lerp(2.3, 1, easeBack(u)),
          lay = () =>
            g.drawImage(
              figures.cv,
              (d.l + figures.ox) * k,
              0,
              (d.r - d.l) * k,
              figures.cv.height,
              (d.l - d.x) * z,
              -figures.oy * z,
              (d.r - d.l) * z,
              figures.h * z,
            ),
          flash = 1 - span(t, d.at + 80, d.at + 460);
        lit(g, () =>
          putAt(g, burst, d.x, NY, {
            a: d.at,
            sx: (0.5 + 0.4 * easeOut(u)) * (F / (H * 0.3)),
            o: flash * 0.75,
          }),
        );
        g.save();
        g.translate(d.x, NY);
        g.globalAlpha = Math.min(1, u * 2.2);
        lay();
        if (flash) {
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = flash * Math.min(1, u * 2.2) * 0.8;
          lay();
        }
        g.restore();
      }
      num.style.opacity = t > Math.max(GO_IN[1], FIGURES[1] + FREEZE) + 20 ? 1 : 0;
    }
    g.restore();

    /* ----- the light, on our side of it all ----- */
    world(f);
    ribbonOfLight(f, spiral, tail, head, thick, t, { side: 1 });
    for (const w of arches) ribbonOfLight(f, w, tails, heads, thick * 0.8, t, { side: 1 });
    for (const [w, q] of [[spiral, head], [arches[0], heads], [arches[1], heads]])
      if (q > 0 && q < 0.999) {
        const [x, y] = w(q);
        for (let i = 0; i < 2; i++)
          grit.add(x, y, { v: 0.2, s: 1.4, c: pick(["#ffffff", "#8fdcff", "#b7a8ff"]) });
        lit(f, () => putAt(f, shine, x, y, { sx: 0.75, o: 1 }));
      }
    glory.gather(f, t - HIT, built, shard, shine);
    glory.before(f, t, glow, t - STAR, shine, calm);
    if (t > HIT && !struck) {
      struck = true;
      for (let i = 0; i < 170; i++)
        grit.add(rnd(-1, 1) * W * 0.06, 0, {
          v: 0.95,
          up: 0.45,
          s: 1.7,
          life: 1100,
          c: pick(["#ffffff", "#ffffff", "#9fe2ff", "#b7a8ff"]),
        });
    }
    for (const [d, r] of [[0, 0.55], [130, 0.7], [280, 0.85]]) {
      const q = span(t, HIT + d, HIT + d + 560);
      if (q > 0 && q < 1)
        ring(f, 0, 0, W * r * easeOut(q), H * 0.024 * (1 - q) + 1, (1 - q) * 0.9, 0.2);
    }
    const blow = span(t, HIT, HIT + 480);
    if (blow > 0 && blow < 1)
      lit(f, () => {
        putAt(f, shine, 0, 0, { sx: 2.4 + blow * 5, o: 1 - blow });
        putAt(f, burst, 0, 0, { a: 0.3, sx: 0.5 + easeOut(blow) * 1.5, o: (1 - blow) * 0.8 });
      });
    // The flake on top lights up.
    if (t > STAR && !lighted) {
      lighted = true;
      for (let i = 0; i < 120; i++)
        grit.add(0, -TOP, { v: 1.1, s: 2, life: 1300, c: pick(["#ffffff", "#9fe2ff", "#b7a8ff"]) });
    }
    if (glow > 0) {
      const u = span(t, STAR, STAR + 900);
      lit(f, () => {
        putAt(f, shine, 0, -TOP, { sx: 2.4 + 4 * easeOut(u) * (1 - u), o: 0.55 + 0.45 * (1 - u) });
        putAt(f, wheel, 0, -TOP, {
          a: t / 1400,
          sx: easeOut(u) * 1.15,
          o: 0.35 * (1 - span(t, STAR + 300, STAR + 900)),
        });
      });
      for (const d of [0, 160]) {
        const q = span(t, STAR + d, STAR + d + 900);
        if (q > 0 && q < 1)
          ring(f, 0, -TOP, H * 1.7 * easeOut(q), H * 0.02 * (1 - q) + 1, (1 - q) * 0.8);
      }
    }
    grit.step(f, dt);
    f.restore();
    // In the sky, behind the palace.
    fireworks ??= iceFireworks(
      bangs.map(([at, x, y, r]) => [at, x * W, y * H, r * H]),
      [scaled(get("bang"), 1 / (H * 0.16))],
    );
    if (t > STAR && t < GRAND_MS) {
      f.save();
      f.translate(CX, lerp(H * 0.94, H, span(t, ...GO_IN)));
      fireworks(f, t, (x, y, s) => {
        for (let i = 0; i < 26; i++)
          dust.add(CX + x, H * 0.95 + y, { v: (s / H) * 3.4, s: 1.4, life: 900, c: pick(["#ffffff", "#9fe2ff", "#b7a8ff"]) });
      });
      f.restore();
    }
  };

  const drift = Array.from({ length: 34 }, (_, i) => ({
    x: rnd(0, W),
    y: rnd(0, H),
    v: rnd(0.05, 0.13) * H,
    s: flakes[i % 3],
    a: rnd(0, TAU),
    va: rnd(-0.7, 0.7),
    o: rnd(0.25, 0.65),
  }));
  const names = Object.keys(later);

  await play(
    c,
    (real, dt, sec) => {
      const t = real / pace;
      back.begin(real, dt);
      front.begin(real, dt);
      const g = back.g,
        f = front.g;
      if (rv.go) gone += dt;
      props.t = t;
      // The land comes up slowly over the last result, which goes meanwhile.
      if (t < NEAR) {
        back.cv.style.opacity = smooth(span(t, 120, 1250));
        fade(".last-round > *", 1 - smooth(span(t, 200, 1000)));
      } else back.cv.style.opacity = 1;
      // What the later shots need is painted a little at a time while the first one runs.
      frame++;
      if (frame > 30 && frame % 2) palace.make(1);
      if (frame > 4 && frame % 6 === 0) {
        const next = names.find((n) => !had[n]);
        if (next) get(next);
      }

      dissolve(f, t);
      if (t < FLY) close(g, f, t, dt, real);
      else if (t < FALL) flight(g, f, t, dt);
      else wide(g, f, t, dt);

      const big = t < FLY ? lerp(1, 1.9, span(t, NEAR, TURN)) : t < FALL ? 2.2 : 1;
      for (const s of drift) {
        s.y += s.v * sec * big;
        s.x += Math.sin(t / 900 + s.a) * H * 0.02 * sec;
        s.a += s.va * sec;
        if (s.y > H * 1.05) ((s.y = -H * 0.05), (s.x = rnd(0, W)));
        putAt(f, s.s, s.x, s.y, { a: s.a, sx: big, o: s.o * span(t, 0, 500) });
      }
      dust.step(f, dt);
      // Behind the number, and then its colour, all of it goes quiet.
      if (gone) {
        f.fillStyle = `rgba(6,12,46,${DIM * smooth(span(gone, 0, 620))})`;
        f.fillRect(0, 0, W, H);
      }
      // The light fills the picture at every cut.
      let white = 0;
      for (const [cut, a, b] of [[FLY, 130, 300], [FALL, 120, 260]])
        white = Math.max(
          white,
          t < cut ? span(t, cut - a, cut) ** 2 : 1 - easeOut(span(t, cut, cut + b)),
        );
      white = Math.max(white, t > HIT ? 0.75 * (1 - easeOut(span(t, HIT, HIT + 300))) : 0);
      if (white > 0) {
        f.fillStyle = `rgba(222,244,255,${clamp(white, 0, 1)})`;
        f.fillRect(0, 0, W, H);
      }
    },
    // Until the celebration takes over.
    6000,
  );
}
/** The same picture, drawn s times as large. */
export const scaled = (p, s) => ({ cv: p.cv, w: p.w * s, h: p.h * s, ox: p.ox * s, oy: p.oy * s });
