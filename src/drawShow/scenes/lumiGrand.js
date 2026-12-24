// The grand draw: Lumi builds a palace of ice. The last result dissolves into snow, which whirls
// down on a night plain, and out of the whirl of light she appears, turning, while ice flowers
// open round her. We come up to her as a great flake of light turns behind her, and she throws
// the light. Then we fly after it over the frozen land, crystals springing up along its way.
// Then, without her, it falls out of the sky on the empty ice: the ground cracks with light, the
// palace rises past the top of the picture, we draw back until all of it is in sight, the flake
// on its highest tower lights up with the sky, and we go in to the front wall, where the number
// freezes figure by figure. The land stays behind the number and its colour, dimmed, and the
// celebration (lumiGrandReveal.js) goes on in it. The palace is in lumiPalace.js; the rest is
// shared with the shorter scene (lumi.js).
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
  ribbonOfLight,
} from "./lumiIce.js";
import { cluster, cracks, curtain, icePalace, PALACE, sigil } from "./lumiPalace.js";
import { HORIZON, plain } from "./lumiPlain.js";
import { lumi } from "./lumiPuppet.js";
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
export const GRAND_MS = 9000;
const COME = 1050, // she appears in the whirl of light
  NEAR = 2150, // we go up to her
  TURN = 3480, // she swings round
  THROW = 3640, // the light leaves her hand
  FLY = 4160, // from her to the flight over the land
  FALL = 5120, // from the flight to the empty plain
  HIT = 5400, // the light strikes the ground
  BUILT = 6900, // the palace stands
  STAR = 6840, // the flake on the highest tower lights up
  GO_IN = [7380, 8260], // we go in to the front wall
  FIGURES = [7640, 8220], // the first and the last figure freeze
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
 */
export function iceFireworks(list, flakes) {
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
        nth.set(one, n++);
        add(x, y, s);
      }
      const i = nth.get(one),
        out = easeOut(Math.min(1, u * 2.1));
      lit(g, () => {
        putAt(g, flakes[i % flakes.length], x, y + u * u * s * 0.25, {
          a: i + u * 0.5,
          sx: s * (0.12 + 0.88 * out),
          o: (1 - u) ** 1.3 * 1.2 * o,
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
  return (set = {
    W,
    H,
    Z,
    t: GRAND_MS,
    land: plain(W, H, k),
    palace: icePalace(Z, k),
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
  const { root, k, live } = layer(c),
    pace = D / GRAND_MS;

  // The last picture is framed like the shorter scene, so the number is as large as there.
  const props = newSet(W, H, k),
    { Z, land, palace } = props,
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

  const her = lumi(LARGE),
    ballR = 24 * her.z,
    ball = iceBall(ballR, k),
    shine = paintGlow(H * 0.12, "150,215,255", 1),
    burst = iceBurst(H * 0.3, k),
    wheel = sigil(H * 0.46, k),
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
      [hand[0] + W * 0.16, hand[1] - H * 0.16],
      [W * 0.9, H * 0.5],
      [W * 1.25, H * 0.2],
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
  const close = (g, f, t, dt, real) => {
    const turn = easeInOut(span(t, TURN, THROW + 30)),
      wind = Math.sin(Math.PI * span(t, TURN - 170, TURN + 50)),
      kick = t > THROW ? Math.exp(-(t - THROW) / 170) : 0,
      near = easeInOut(span(t, NEAR, TURN - 130)),
      // Seen from ever nearer; at 1 she is as large as in the shorter scene.
      s =
        Math.exp(lerp(Math.log(lerp(0.36, 0.46, smooth(span(t, 300, NEAR + 300)))), 0, near)) *
        (1 + 0.07 * span(t, TURN - 160, FLY)),
      z = 1 + 0.75 * near + 0.06 * span(t, TURN - 160, FLY),
      hor = H * (0.74 + 0.06 * near),
      x = lerp(W * 0.5, lerp(W * 0.42, W * 0.36, turn), near) - kick * H * 0.03,
      feet = hor + H * lerp(0.42, 0.6, near) * s,
      chest = feet - LARGE * 0.71 * s,
      grow = easeOut(span(t, NEAR + 60, TURN - 60)),
      here = span(t, COME, COME + 480),
      pose = easeInOut(span(t, NEAR - 200, NEAR + 260)),
      held = 1 - span(t, TURN + 20, THROW);
    putAt(g, land, W * 0.5 - W * (0.5 + 0.02 * near) * z, hor - H * HORIZON * z, { sx: z });
    // The sky begins to stir.
    lit(g, () =>
      putAt(g, get("sky"), W * (0.5 + 0.03 * Math.sin(t / 700)), hor - H * 0.68 * z, {
        sx: z,
        o: 0.5 * smooth(span(t, 500, TURN)),
      }),
    );

    f.save();
    f.translate(Math.sin(t / 11) * H * 0.009 * kick, Math.cos(t / 9) * H * 0.008 * kick);
    // The great flake: flat on the ice under her, and upright behind her.
    const open = easeBack(span(t, COME - 250, COME + 450)),
      off = easeOut(span(t, THROW, THROW + 420));
    lit(f, () => {
      f.save();
      f.translate(x, feet);
      f.scale(1, 0.16);
      putAt(f, wheel, 0, 0, { a: t / 1500, sx: 2.1 * s * open, o: 0.85 * (1 - off) });
      f.restore();
      const up = easeBack(span(t, NEAR + 120, NEAR + 850));
      if (up > 0)
        putAt(f, wheel, x, chest - H * 0.03 * s, {
          a: -t / 1300 - turn * 1.2,
          sx: s * up * (1 + off * 1.1),
          o: 0.8 * (1 - off),
        });
      putAt(f, shine, x, chest, { sx: 6 * s * grow, o: 0.3 * held });
    });

    // Ice flowers open on both sides of her, the far ones first.
    const beds = get("clusters");
    flowers.forEach(([X, Y, l, n], i) => {
      const at = COME + 260 + Math.abs(X) * 520,
        u = span(t, at, at + 420);
      if (!u) return;
      const spot = [x + X * W * s * 1.3, feet + Y * H * s * 3],
        size = { sx: l * s * (i % 2 ? -1 : 1) * lerp(0.5, 1, u), sy: l * s * easeBack(u) };
      putAt(f, beds[n], ...spot, size);
      if (u < 1) {
        lit(f, () => putAt(f, beds[n], ...spot, { ...size, o: 1 - u }));
        if (Math.random() < dt / 40)
          dust.add(spot[0], spot[1] - l * H * 0.4 * s * u, { v: 0.14, s: 1.2, up: 0.06 });
      }
    });
    // The whirl she comes out of: two bands of light winding up round her.
    const wound = easeInOut(span(t, COME - 260, COME + 620)),
      unwound = smooth(span(t, COME + 120, NEAR + 150)) * 0.999,
      tallNow = LARGE * s,
      coil = (m) => (q) => {
        const a = m * (q * TAU * 2.6 - t / 420) + (m > 0 ? 0 : Math.PI),
          r = tallNow * (0.42 - 0.24 * q);
        return [
          x + Math.cos(a) * r,
          feet - tallNow * 1.08 * q + Math.sin(a) * r * 0.24,
          Math.sin(a) > 0 ? 1 : 0,
        ];
      },
      coils = (side) => {
        if (t < NEAR + 200)
          for (const m of [1, -1])
            ribbonOfLight(f, coil(m), unwound, wound, tallNow * 0.05, t, { side });
      };
    coils(0);
    // Splinters of ice going round her, faster and faster, and away with the light.
    const spin = t / 900 + 5.5 * span(t, NEAR, THROW) ** 2.2,
      away = easeInOut(span(t, THROW - 20, THROW + 340)),
      splinters = (side) => {
        for (const p of orbit) {
          const a = p.a + spin * p.v,
            far = Math.sin(a);
          if (far > 0 !== side) continue;
          const u = span(t, NEAR + p.a * 60, NEAR + 480 + p.a * 60);
          if (!u) continue;
          const r = p.r * H * 0.5 * s * lerp(1.7, 1, easeOut(u));
          putAt(
            f,
            shard,
            x + Math.cos(a) * r + away * W * (0.9 + p.s * 0.5),
            chest + (p.y + far * 0.2) * H * 0.62 * s - away * H * 0.1,
            {
              a: lerp(Math.cos(a) * 0.5 + 0.2, Math.PI / 2, away),
              sx: p.s * s * (1 + far * 0.35),
              o: u * (side ? 1 : 0.6),
            },
          );
        }
      };
    splinters(false);
    f.save();
    f.translate(x, feet);
    f.scale(s, s);
    // She turns on her toes out of the light, comes to rest, and gathers it in her hands.
    const round = (1 - easeOut(span(t, COME, COME + 820))) * TAU * 1.5;
    let own;
    faded(f, smooth(here), (f) => {
      own = her.draw(f, 0, 0, {
        ...(t < NEAR + 260
          ? { from: "twirl", to: "gather", q: pose, sx: round ? Math.cos(round) || 0.02 : 1 }
          : { from: "gather", to: "shoot", q: turn }),
        t: real,
        wind: t < THROW ? 0.7 + wind + grow * 0.5 + 1.2 * (1 - easeOut(span(t, COME, NEAR))) : 2.3,
        lift: 0.02 * Math.sin(t / 60) * span(t, THROW, THROW + 200),
        nod: turn > 0.5 ? 0 : 0.04 * Math.sin(t / 260),
        lean: -0.04 * wind - 0.04 * kick,
      });
    });
    own ??= { palm: [0, 0], hands: [0, 0] };
    const onStage = ([X, Y]) => [x + X * s, feet + Y * s],
      hands = onStage(own.hands);
    f.restore();
    hand = onStage(own.palm);
    coils(1);
    // She is still all light when she comes.
    const flare = Math.sin(Math.PI * span(t, COME - 200, COME + 760));
    if (flare > 0)
      lit(f, () => {
        putAt(f, shine, x, feet - tallNow * 0.5, { sx: 4.6 * s * 3 * flare * 0.5, sy: 4 * flare, o: flare });
        putAt(f, burst, x, feet - tallNow * 0.52, { a: t / 700, sx: 0.75 * flare, o: 0.55 * flare });
      });
    if (here && here < 1)
      for (let i = 0; i < 3; i++)
        dust.add(x + rnd(-0.12, 0.12) * tallNow, feet - rnd(0, 1) * tallNow, { v: 0.35, s: 1.5, c: pick(["#ffffff", "#9fe2ff", "#b7a8ff"]) });

    if (held > 0) {
      const X = lerp(hands[0], hand[0], turn),
        Y = lerp(hands[1], hand[1], turn),
        size = grow * (1 + 0.05 * Math.sin(t / 45) + wind * 0.2) * s;
      lit(f, () => putAt(f, ball, X, Y, { sx: size * 1.5, o: 0.3 * held }));
      putAt(f, ball, X, Y, { sx: size, a: t / 900, o: Math.min(1, held * 2) });
      // Snow drawn in from the whole picture.
      lit(f, () => {
        for (let i = 0; i < 60; i++) {
          f.fillStyle = ["#e8fbff", "#9fe2ff", "#c3b7ff"][i % 3];
          const u = (t / 640 + i * 0.137) % 1,
            r = (1 - u) ** 1.5 * H * 0.8 + ballR * 0.6 * s,
            a = i * 2.4 + u * 4.6;
          for (let j = 0; j < 5; j++) {
            const e = a - j * 0.045,
              R = r * (1 + j * 0.03);
            f.globalAlpha =
              Math.sin(Math.PI * u) * (0.9 - j * 0.17) * span(t, NEAR, NEAR + 400) * held;
            f.beginPath();
            f.arc(
              X + Math.cos(e) * R,
              Y + Math.sin(e) * R * 0.72,
              H * (0.0044 - j * 0.0007),
              0,
              TAU,
            );
            f.fill();
          }
        }
      });
    }
    splinters(true);
    if (t > THROW) {
      if (!thrown) {
        thrown = true;
        for (let i = 0; i < 110; i++)
          dust.add(...hand, {
            v: 1.1,
            s: 2.1,
            vx: H * 0.3,
            c: pick(["#ffffff", "#9fe2ff", "#b7a8ff"]),
          });
      }
      const u = span(t, THROW, THROW + 170),
        out = easeOut(span(t, THROW, THROW + 230));
      lit(f, () => putAt(f, shine, ...hand, { sx: 6.5 * out, o: 0.45 }));
      ribbonOfLight(f, past, 0, out, H * 0.085, t, {});
      putAt(f, burst, ...hand, {
        a: t / 900 + (1 - easeOut(u)) * 1.2,
        sx: easeBack(u) * (1.05 + 0.05 * Math.sin(t / 40)),
      });
      for (const [d, w] of [[0, 0.022], [110, 0.012], [230, 0.008]]) {
        const q = span(t, THROW + d, THROW + d + 400);
        if (q > 0 && q < 1)
          ring(f, ...hand, H * 0.85 * easeOut(q), H * w * (1 - q) + 1, 1 - q);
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
  ];
  let fireworks, whole;
  const wide = (g, f, t, dt) => {
    const s =
        t < GO_IN[0]
          ? lerp(1.6 - 0.06 * span(t, FALL, HIT), FAR, easeInOut(span(t, HIT + 160, BUILT - 40))) *
            (1 - 0.02 * span(t, BUILT - 40, GO_IN[0]))
          : lerp(FAR * 0.98, 1, easeInOut(span(t, ...GO_IN))),
      quake = t > HIT ? Math.exp(-(t - HIT) / 420) + 0.12 * (1 - span(t, HIT, BUILT)) : 0,
      dx = Math.sin(t / 13) * H * 0.012 * quake,
      dy = Math.cos(t / 10) * H * 0.01 * quake,
      base = HOR + (GY - HOR) * s,
      glow = smooth(span(t, STAR, STAR + 420)),
      built = span(t, HIT - 10, BUILT);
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
    lights(g, get("sky"), W, H, t, 0.28 * built + 0.85 * glow, 1.02 + 0.1 * glow);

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
          o: 0.75 * (1 - span(t, STAR + 500, STAR + 1300)),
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
