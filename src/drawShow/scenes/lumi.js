// Lumi builds the castle, in two shots. First close to her: the ice princess gathers light between
// her hands and throws it out of the picture. Then far off, without her: the light comes in from
// outside the picture, down on an empty plain of ice, and winds upwards, drawing a castle of ice
// up with it, and the number freezes figure by figure on its front wall. She is in lumiPuppet.js and lumiArt.js,
// the plain in lumiPlain.js, the castle in lumiCastle.js, the magic in lumiIce.js, what follows
// in lumiReveal.js.
import {
  easeInOut,
  easeOut,
  paintGlow,
  pick,
  rnd,
  TAU,
} from "../paintKit.js";
import { iceCastle, SPAN, TALL, WALL } from "./lumiCastle.js";
import {
  frostDust,
  iceBall,
  iceBurst,
  iceFigures,
  iceFlake,
  ICE_INK,
  ribbonOfLight,
} from "./lumiIce.js";
import { HORIZON, plain } from "./lumiPlain.js";
import { lumi } from "./lumiPuppet.js";
import {
  easeBack,
  layer,
  lerp,
  number,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

/** How long it takes, and in that time (ms): */
export const LUMI_MS = 3900;
const TURN = 430, // she swings round
  THROW = 570, // the light leaves her hand
  CUT = 1100, // from her to the empty plain
  HIT = 1540, // the light strikes the ground
  BUILT = 3080, // the castle stands
  FIGURES = [2480, 2920]; // the first and the last figure freeze

/** The sheet of ice that spreads under the castle, w wide and h deep, from its middle. */
const iceFloor = (w, h, k) =>
  pic(w, h, w / 2, h * 0.3, k, (g) => {
    g.save();
    g.scale(1, h / w);
    g.fillStyle = rad(g, 0, 0, 0, 0, w * 0.1, w * 0.5, [
      [0, "rgba(190,242,255,.95)"],
      [0.35, "rgba(96,168,240,.8)"],
      [0.75, "rgba(70,96,205,.42)"],
      [1, "rgba(60,70,180,0)"],
    ]);
    g.fillRect(-w / 2, -w / 2, w, w * 1.3);
    g.restore();
    // Long planes, as light lies on a frozen lake.
    for (let i = 0; i < 26; i++) {
      const y = rnd(-0.18, 0.5) * h,
        far = 1 - Math.abs(y / h) * 1.5,
        x = rnd(-0.4, 0.4) * w * far,
        l = rnd(0.05, 0.16) * w * far;
      g.fillStyle = i % 3 ? "rgba(232,250,255,.24)" : "rgba(60,80,210,.2)";
      poly(g, [
        [x - l, y],
        [x - l * 0.2, y - h * 0.012],
        [x + l, y],
        [x + l * 0.3, y + h * 0.014],
      ]);
      g.fill();
    }
  });

export async function scene(c) {
  const { W, H, D, text } = c;
  // On the first draw of the day the type is not there yet, and the figures are cut from it.
  const font = "800 90px Manrope";
  if (!document.fonts.check(font, text))
    await Promise.race([document.fonts.load(font, text), c.wait(250)]);
  const { root, k, live } = layer(c),
    pace = D / LUMI_MS;

  const Z = Math.min((W * 0.86) / SPAN, (H * 0.85) / TALL),
    CX = W * 0.5,
    GY = H * 0.885,
    F = Math.min(
      c.fit(W * 0.5),
      (WALL.half * Z * 1.74) / (0.64 * text.length),
      WALL.top * Z * 0.92,
    ),
    NY = GY - WALL.side * Z * 0.56,
    // Close to her: down to her knees, the rest is below the picture.
    LARGE = H * 1.32;
  const back = live(),
    num = number(
      c,
      root,
      CX,
      NY,
      F,
      `padding:0;line-height:1.1;letter-spacing:0;${ICE_INK};opacity:0`,
    ),
    front = live();
  c.final(num);
  const rv = (num.rv = { go: false });

  const near = lumi(LARGE),
    ballR = 25 * near.z,
    ball = iceBall(ballR, k),
    shine = paintGlow(H * 0.12, "150,215,255", 1),
    burst = iceBurst(H * 0.27, k),
    land = plain(W, H, k),
    castle = iceCastle(Z, k),
    flakes = [0.034, 0.022, 0.014].map((r) => iceFlake(r * H, k, 0.25)),
    dust = frostDust(H);
  // Painted while she gathers the light: see below.
  let figures, floor, cols;

  /** Where every figure stands in the picture of all of them. */
  const columns = () => {
    const nb = num.getBoundingClientRect(),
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
      at: lerp(...FIGURES, mids.length > 1 ? i / (mids.length - 1) : 0),
      hit: false,
    }));
  };

  // The way of the light over the plain: in from the left, as it left the first shot at
  // the right, down on the empty ice, then round and up the castle.
  const R0 = SPAN * 0.47 * Z,
    TURNS = 2.75,
    AIR = 0.27; // the part of the way that is through the air
  let hand = [W * 0.55, H * 0.35];
  const curve = (u, a, b, e, d) => {
    const v = 1 - u;
    return [0, 1].map(
      (i) =>
        v ** 3 * a[i] +
        3 * v * v * u * b[i] +
        3 * v * u * u * e[i] +
        u ** 3 * d[i],
    );
  };
  const way = (s) => {
    if (s < AIR)
      return [
        ...curve(
          s / AIR,
          [-W * 0.08, H * 0.3],
          [W * 0.14, -H * 0.02],
          // It lands along the ice, the way it then goes round.
          [CX - W * 0.2, GY + R0 * 0.09],
          [CX, GY + R0 * 0.09],
        ),
        1,
      ];
    const u = (s - AIR) / (1 - AIR),
      a = Math.PI / 2 - u * TURNS * TAU,
      r = R0 * (1 - u) ** 0.8 + H * 0.012;
    return [
      CX + Math.cos(a) * r,
      GY - castle.top * u ** 1.15 + Math.sin(a) * r * 0.09,
      Math.sin(a) >= 0 ? 1 : 0,
    ];
  };
  /** Close to her: from her palm out of the picture, past us. */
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
  const drift = Array.from({ length: 24 }, (_, i) => ({
    x: rnd(0, W),
    y: rnd(0, H),
    v: rnd(0.05, 0.12) * H,
    s: flakes[i % 3],
    a: rnd(0, TAU),
    va: rnd(-0.7, 0.7),
    o: rnd(0.25, 0.65),
  }));
  let gone = 0,
    frame = 0,
    struck = false,
    thrown = false;
  /** Draws with colours that add up to light. */
  const lit = (g, f) => {
    g.save();
    g.globalCompositeOperation = "lighter";
    f();
    g.restore();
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

  /* ---------- the first shot ---------- */
  const close = (g, f, t, dt, real) => {
    const turn = easeInOut(span(t, TURN, THROW + 30)),
      wind = Math.sin(Math.PI * span(t, TURN - 170, TURN + 50)),
      kick = Math.exp(-Math.max(0, t - THROW) / 150) * (t > THROW ? 1 : 0),
      push = 1 + 0.07 * easeInOut(span(t, 0, CUT));
    // The land behind her, much nearer.
    const z = 1.75 * push;
    putAt(g, land, W * 0.5 - W * 0.3 * z, H * (0.8 - HORIZON * z), {
      sx: z,
    });

    f.save();
    // The picture shakes as she lets go, and comes slowly nearer.
    f.translate(W * 0.4, H * 0.4);
    f.scale(push, push);
    f.translate(
      -W * 0.4 + Math.sin(t / 11) * H * 0.007 * kick,
      -H * 0.4 + Math.cos(t / 9) * H * 0.006 * kick,
    );
    const x = lerp(W * 0.4, W * 0.36, turn) - kick * H * 0.02,
      at = near.draw(f, x, H * 1.4, {
        from: "gather",
        to: "shoot",
        q: turn,
        t: real,
        wind: t < THROW ? 0.6 + wind : 2.1,
        lift: 0.02 * Math.sin(t / 60) * span(t, THROW, THROW + 200),
        nod: turn > 0.5 ? 0 : 0.04 * Math.sin(t / 260),
        lean: -0.04 * wind - 0.035 * kick,
      });
    hand = at.palm;

    // The ball of light grows between her hands, drawing in the frost round it.
    const grow = easeOut(span(t, 0, TURN - 30)),
      held = 1 - span(t, TURN + 20, THROW);
    if (held > 0) {
      const X = lerp(at.hands[0], hand[0], turn),
        Y = lerp(at.hands[1], hand[1], turn),
        size = grow * (1 + 0.05 * Math.sin(t / 45) + wind * 0.35);
      lit(f, () => putAt(f, ball, X, Y, { sx: size * 1.9, o: 0.4 * held }));
      putAt(f, ball, X, Y, { sx: size, a: t / 900, o: Math.min(1, held * 2) });
      lit(f, () => {
        for (let i = 0; i < 34; i++) {
          f.fillStyle = ["#e8fbff", "#9fe2ff", "#c3b7ff"][i % 3];
          const u = (t / 420 + i * 0.137) % 1,
            r = (1 - u) ** 1.4 * H * 0.5 + ballR * 0.6,
            a = i * 2.4 + u * 4.2;
          // A speck with a short trail.
          for (let j = 0; j < 5; j++) {
            const e = a - j * 0.05,
              R = r * (1 + j * 0.03);
            f.globalAlpha =
              Math.sin(Math.PI * u) * (0.95 - j * 0.18) * grow * held;
            f.beginPath();
            f.arc(
              X + Math.cos(e) * R,
              Y + Math.sin(e) * R * 0.8,
              H * (0.0046 - j * 0.0007),
              0,
              TAU,
            );
            f.fill();
          }
        }
      });
    }
    if (t > THROW) {
      if (!thrown) {
        thrown = true;
        for (let i = 0; i < 70; i++)
          dust.add(...hand, {
            v: 0.9,
            s: 2,
            vx: H * 0.25,
            c: pick(["#ffffff", "#9fe2ff", "#b7a8ff"]),
          });
      }
      const u = span(t, THROW, THROW + 170),
        out = easeOut(span(t, THROW, THROW + 230));
      // Its light falls back on her.
      lit(f, () => putAt(f, shine, ...hand, { sx: 5 * out, o: 0.4 }));
      ribbonOfLight(f, past, 0, out, H * 0.06, t, {});
      putAt(f, burst, ...hand, {
        a: t / 900 + (1 - easeOut(u)) * 1.2,
        sx: easeBack(u) * (1 + 0.04 * Math.sin(t / 40)),
      });
      const w = span(t, THROW, THROW + 360);
      if (w < 1)
        ring(f, ...hand, H * 0.62 * easeOut(w), H * 0.016 * (1 - w) + 1, 1 - w);
      if (Math.random() < dt / 8) {
        const p = past(rnd(0, 0.8));
        dust.add(p[0], p[1], { v: 0.25, s: 1.8, vx: H * 0.9, life: 420 });
      }
    }
    f.restore();
  };

  /* ---------- the second shot ---------- */
  const wide = (g, f, t, dt) => {
    putAt(g, land, 0, 0);
    const spread = easeOut(span(t, HIT, HIT + 900));
    if (spread)
      putAt(g, floor, CX, GY, { sx: spread, sy: 0.4 + 0.6 * spread });

    const head =
        t < HIT
          ? AIR * easeInOut(span(t, CUT + 20, HIT)) ** 0.85
          : AIR + (1 - AIR) * smooth(span(t, HIT, BUILT - 40)),
      tail = smooth(span(t, HIT + 120, BUILT + 260)) * 0.999,
      thick = H * 0.021,
      built = span(t, HIT - 10, BUILT);
    ribbonOfLight(g, way, tail, head, thick, t, { side: 0 });
    castle.draw(g, CX, GY, built, { t });
    for (const [x, y] of built > 0 && built < 1 ? castle.tips(built) : [])
      if (Math.random() < dt / 60)
        dust.add(CX + x + rnd(-1, 1) * 14 * Z, GY + y, { v: 0.14, up: 0.05 });

    /* ----- the figures ----- */
    if (!rv.go) {
      for (const d of cols) {
        const u = span(t, d.at, d.at + 230);
        if (!u) continue;
        if (!d.hit) {
          d.hit = true;
          for (let i = 0; i < 26; i++)
            dust.add(CX + d.x, NY, { v: 0.5, s: 1.3, up: 0.06 });
        }
        const z = lerp(1.75, 1, easeBack(u)),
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
            );
        g.save();
        g.translate(CX + d.x, NY);
        g.globalAlpha = Math.min(1, u * 2.2);
        lay();
        const flash = 1 - span(t, d.at + 60, d.at + 420);
        if (flash) {
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = flash * Math.min(1, u * 2.2) * 0.8;
          lay();
        }
        g.restore();
      }
      num.style.opacity = t > FIGURES[1] + 230 ? 1 : 0;
    }

    /* ----- the light, on our side of it all ----- */
    ribbonOfLight(f, way, tail, head, thick, t, { side: 1 });
    if (head > 0 && head < 0.999) {
      const [x, y] = way(head);
      for (let i = 0; i < 2; i++)
        dust.add(x, y, {
          v: 0.16,
          s: 1.2,
          c: pick(["#ffffff", "#8fdcff", "#b7a8ff"]),
        });
      lit(f, () => putAt(f, shine, x, y, { sx: 0.55, o: 1 }));
    }
    if (t > HIT && !struck) {
      struck = true;
      for (let i = 0; i < 100; i++)
        dust.add(CX + rnd(-1, 1) * W * 0.05, GY, {
          v: 0.75,
          up: 0.3,
          s: 1.5,
          life: 900,
        });
    }
    const blow = span(t, HIT, HIT + 420);
    if (blow > 0 && blow < 1) {
      ring(f, CX, GY, W * 0.42 * easeOut(blow), H * 0.02 * (1 - blow) + 1, (1 - blow) * 0.9, 0.2);
      lit(f, () =>
        putAt(f, shine, CX, GY, { sx: 1.6 + blow * 2.6, o: (1 - blow) * 0.95 }),
      );
    }
    // The flake on top lights up when it is there.
    const crowned = span(t, BUILT - 120, BUILT + 420);
    if (crowned > 0 && crowned < 1)
      lit(f, () =>
        putAt(f, shine, CX, GY - castle.top, {
          sx: 0.8 + 1.8 * easeOut(crowned),
          o: (1 - crowned) * 0.75,
        }),
      );
  };

  await play(
    c,
    (real, dt, sec) => {
      const t = real / pace;
      back.begin(real, dt);
      front.begin(real, dt);
      const g = back.g,
        f = front.g;
      if (rv.go) gone += dt;
      // The whole picture comes and goes as one.
      back.cv.style.opacity = front.cv.style.opacity =
        smooth(span(t, 0, 200)) * (1 - span(gone, 150, 900));
      // The second shot is painted a little at a time while the first one runs.
      frame++;
      if (frame > 4) castle.make(1);
      if ((frame > 8 || t > CUT) && !floor) floor = iceFloor(W * 0.86, H * 0.26, k);
      else if ((frame > 12 || t > CUT) && !figures) {
        figures = iceFigures(num, k);
        cols = columns();
      }

      if (t < CUT) close(g, f, t, dt, real);
      else {
        if (!figures) {
          figures = iceFigures(num, k);
          cols = columns();
        }
        wide(g, f, t, dt);
      }

      const big = t < CUT ? 1.9 : 1;
      for (const s of drift) {
        s.y += s.v * sec * big;
        s.x += Math.sin(t / 900 + s.a) * H * 0.02 * sec;
        s.a += s.va * sec;
        if (s.y > H * 1.05) ((s.y = -H * 0.05), (s.x = rnd(0, W)));
        putAt(f, s.s, s.x, s.y, { a: s.a, sx: big, o: s.o });
      }
      dust.step(f, dt);
      // The light fills the picture, and behind it we are out on the plain.
      const white = t < CUT ? span(t, CUT - 110, CUT) ** 2 : 1 - easeOut(span(t, CUT, CUT + 300));
      if (white > 0) {
        f.fillStyle = `rgba(222,244,255,${white})`;
        f.fillRect(0, 0, W, H);
      }
    },
    1000,
  );
}
