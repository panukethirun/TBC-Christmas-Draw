// After the snow globe: the ball lifts off its base and comes to the centre with the number,
// the snow in it whirling up again. For the colour that snow takes the band colour, buries
// the village from the ground up and fills the ball, which sinks flat into the card. The
// celebration is the storm let out of the glass: it wheels round the card, heaps up on its
// top edge and rocks small globes.
import { clamp, easeOut, put, rnd, snowflake, TAU } from "../paintKit.js";
import {
  paintBank,
  paintBase,
  paintFleck,
  paintGlass,
  paintInside,
} from "./globe.js";
import { easeBack, lerp, lin, pic, putAt, rad, smooth, span } from "./kit.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  party,
  settle,
  tone,
} from "./revealKit.js";

const WHITE = "240,248,252";
const rgbOf = (c) => c.match(/\d+,\d+,\d+/)[0];

/** From the middle of the number to the nearer of the stage's top and foot. */
function roomRound(card, number) {
  const n = number.getBoundingClientRect(),
    y = n.top + n.height / 2;
  let e = card.parentElement;
  while (e && e.offsetHeight < n.height * 1.8) e = e.parentElement;
  if (!e) return n.height;
  const b = e.getBoundingClientRect();
  return Math.min(y - b.top, b.bottom - y);
}

/**
 * The ball in the card. Its flakes live in a round world 1 in radius, so they keep their
 * places whatever the ball's size or shape; draw() paints it as a = half its width, b = half
 * its height, r = its corners, y = its middle.
 */
function makeBall(card, number, from) {
  const back = field(card, number, { pad: 2.1, k: 1 }),
    front = field(card, number, { pad: 2.1, k: 1, front: true }),
    // Round the number with room to spare, but never over the edge of a low stage.
    R = clamp(roomRound(card, number) * 0.93, back.em * 1.06, back.h * 0.92),
    k = back.k;
  const art = from ?? {
    R,
    inside: paintInside(R, k),
    glass: paintGlass(R, k),
    bank: paintBank(R, WHITE),
    fleck: paintFleck("255,255,255"),
    snow: Array.from({ length: 260 }, () => {
      const a = rnd(0, TAU),
        r = R * Math.sqrt(rnd(0.01, 0.88));
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: Math.random(),
        a,
        r,
        sp: rnd(0.75, 1.25),
        s: R * rnd(0.006, 0.02),
        ph: rnd(0, TAU),
      };
    }),
  };
  const snow = art.snow.map((p) => ({
    ...p,
    x: p.x / art.R,
    y: p.y / art.R,
    r: p.r / art.R,
    s: p.s / art.R,
    late: Math.random(),
  }));
  const shape = { a: R, b: R, r: R, y: 0, storm: 0, glass: 1, rim: 0 };
  // Dark behind the number, so that it stands out from the white.
  const calm = pic(R * 2, R * 2, R, R, 0.3, (g) => {
    g.fillStyle = rad(g, 0, 0, R * 0.2, 0, 0, R * 0.95, [
      [0, "rgba(10,38,54,.75)"],
      [0.5, "rgba(10,38,54,.5)"],
      [1, "rgba(10,38,54,0)"],
    ]);
    g.fillRect(-R, -R, R * 2, R * 2);
  });
  const ball = {
    back,
    front,
    R,
    snow,
    shape,
    /** The flakes go round in the ball, wind strong; without wind they stay where they are. */
    blow(t, sec, wind) {
      for (const p of snow) {
        p.a += sec * (5 + 4 * p.z) * p.sp * wind;
        const wob = 1 + 0.07 * Math.sin(t / 90 + p.ph),
          near = 1 - Math.exp(-sec * 18 * wind);
        p.x += (Math.cos(p.a) * p.r * wob - p.x) * near;
        p.y += (Math.sin(p.a) * p.r * wob - p.y) * near;
      }
    },
    /**
     * cut: nothing is drawn below this height; near: flakes smaller than this pass behind the
     * number; over(g) paints on top of the village.
     */
    draw(t, { cut, tint, over, near = 0.62 } = {}) {
      const { a, b, r, y, storm, glass } = shape,
        size = a / art.R;
      for (const f of [back, front]) {
        f.wipe();
        f.g.save();
        if (cut !== undefined) {
          f.g.beginPath();
          f.g.rect(-4 * R, -4 * R, 8 * R, 4 * R + cut);
          f.g.clip();
        }
        f.g.translate(0, y);
        f.g.save();
        cardPath(f.g, a * 2, b * 2, r);
        f.g.clip();
      }
      const g = back.g,
        q = front.g;
      putAt(g, art.inside, 0, 0, { sx: size * 1.02, sy: (b / art.R) * 1.02 });
      for (let i = 0; i < 3; i++) {
        const o = {
          a: (t / 1000) * (4.2 - i * 1.1) + i * 2,
          sx: size * (1.08 + i * 0.12),
        };
        putAt(g, art.bank, 0, 0, { ...o, o: storm * (1 - (tint?.q ?? 0)) });
        if (tint) putAt(g, tint.bank, 0, 0, { ...o, o: storm * tint.q });
      }
      putAt(g, calm, 0, 0, {
        sx: a / R,
        sy: (b / R) * 0.62,
        o: Math.min(1, storm * 2.5) * (1 - (tint?.q ?? 0)),
      });
      for (const p of snow) {
        if (p.gone) continue;
        const s = p.s * a * 1.4,
          pic =
            tint && tint.q > p.late
              ? tint.flecks[p.z > 0.6 ? 1 : 0]
              : art.fleck,
          to = p.z < near ? g : q;
        to.globalAlpha = 0.55 + 0.45 * p.z;
        to.drawImage(pic.cv, p.x * a - s, p.y * b - s, s * 2, s * 2);
      }
      g.globalAlpha = q.globalAlpha = 1;
      over?.(g);
      g.restore();
      q.restore();
      putAt(q, art.glass, 0, 0, { sx: size, sy: b / art.R, o: glass });
      if (shape.rim > 0) {
        // Its picture is a round one: once the ball sinks only the edge is left of it.
        q.globalAlpha = shape.rim;
        q.lineWidth = R * 0.02;
        q.strokeStyle = lin(q, -a, -b, a, b, [
          [0, "#f4fffd"],
          [0.5, "rgba(200,226,222,.35)"],
          [1, "#dff3ee"],
        ]);
        cardPath(q, a * 2 - R * 0.02, b * 2 - R * 0.02, r);
        q.stroke();
        q.globalAlpha = 1;
      }
      for (const f of [back, front]) f.g.restore();
    },
  };
  back.cv.ball = ball;
  return ball;
}

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  // Made before the card moves, as it measures the stage.
  const ball = makeBall(card, number, rv),
    at = (x, y, a, kx, ky) =>
      `translate(${x}px, ${y}px) rotate(${a}deg) scale(${kx}, ${ky})`;
  // Straight up off the base first, then over to the centre.
  card.animate(
    [
      {
        transform: at(o.x, o.y, 0, o.kx, o.ky),
        easing: "cubic-bezier(.5,0,.4,1)",
      },
      {
        transform: at(
          o.x * 0.96,
          o.y - card.offsetHeight * 0.27,
          -3,
          o.kx * 1.04,
          o.ky * 1.04,
        ),
        offset: 0.34,
        easing: "cubic-bezier(.45,0,.3,1)",
      },
      {
        transform: at(0, card.offsetHeight * 0.03, 1.5, 1.07, 1.07),
        offset: 0.76,
        easing: "ease-in-out",
      },
      { transform: at(0, 0, 0, 1, 1) },
    ],
    { duration: ms, delay: o.delay, fill: "backwards" },
  );
  if (rv) rv.gone = true;
  const { shape, R } = ball,
    k0 = o.ky,
    // In the scene: the ball's size, how far its middle is below the number, the base's rim.
    r0 = (rv?.R ?? R * k0) / k0,
    low = 0.24 * r0,
    rim = o.y + (0.24 + 0.88) * r0 * k0;
  // It goes on turning until the colour takes it over.
  frames(ball.back.cv, ms + 1500, (t, dt, sec) => {
    if (ball.taken) return;
    const q = smooth(span(t, ms * 0.26, ms * 0.76)),
      wind = smooth(span(t, 40, ms * 0.4)),
      early = t < ms * 0.34,
      m = early && new DOMMatrix(getComputedStyle(card).transform);
    shape.a = shape.b = shape.r = lerp(r0, R, q);
    shape.y = lerp(low, 0, q);
    shape.storm = 0.4 * smooth(span(t, ms * 0.12, ms * 0.6));
    ball.blow(t, sec, wind);
    // Still behind the rim of its base at first.
    ball.draw(t, {
      cut: early ? (rim - m.f) / m.d : undefined,
      near: t < 120 ? 0 : undefined,
    });
  }).then(() => {
    if (!ball.taken) [ball.back, ball.front].forEach((f) => f.cv.remove());
  });
}
/** The empty base gives a little as the ball leaves it, and goes down. */
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1, easing: "ease-out" },
      {
        transform: "translateY(1.6%)",
        opacity: 1,
        offset: 0.14,
        easing: "ease-in-out",
      },
      {
        transform: "translateY(0)",
        opacity: 1,
        offset: 0.26,
        easing: "cubic-bezier(.5,0,.9,.6)",
      },
      { transform: "translateY(46%)", opacity: 0 },
    ],
    { duration: ms * 0.76, fill: "forwards" },
  );

async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = card.querySelector(".cx")?.ball,
    ball = old ?? makeBall(card, number),
    { back, front, shape, R, snow } = ball,
    { w, h, corner } = back,
    k = back.k;
  ball.taken = true;
  const tint = {
    q: 0,
    bank: paintBank(R, rgbOf(tone(band, 0.12))),
    flecks: [0.12, 0.5].map((q) => paintFleck(rgbOf(tone(band, q)))),
  };
  // Lying snow in the band colour: soft lumps of light and shade, glittering.
  const lying = pic(w * 1.1, R * 2.3, w * 0.55, R * 0.12, k, (g) => {
    g.fillStyle = lin(g, 0, 0, 0, R * 2, [
      [0, tone(band, 0.14)],
      [0.3, band],
      [1, tone(band, -0.08)],
    ]);
    g.fillRect(-w, -R, w * 2, R * 4);
    for (let i = 0; i < 60; i++) {
      const x = rnd(-w * 0.55, w * 0.55),
        y = rnd(R * 0.1, R * 2),
        s = rnd(0.06, 0.2) * R;
      g.fillStyle = rad(g, x, y, 0, x, y, s, [
        [0, tone(band, i % 2 ? 0.3 : -0.25, 0.22)],
        [1, tone(band, i % 2 ? 0.3 : -0.25, 0)],
      ]);
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = tone(band, i % 3 ? 0.55 : -0.35, rnd(0.2, 0.75));
      const s = rnd(0.7, 2.2);
      g.fillRect(rnd(-w * 0.55, w * 0.55), rnd(0, R * 2.1), s, s);
    }
  });
  // The roundness of the ball, over the snow in it.
  const round = pic(R * 2, R * 2, R, R, 0.5, (g) => {
    g.fillStyle = rad(g, -R * 0.25, -R * 0.3, R * 0.2, 0, 0, R, [
      [0, tone(band, 0.5, 0.35)],
      [0.45, tone(band, 0.2, 0)],
      [0.8, tone(band, -0.6, 0.16)],
      [1, tone(band, -0.8, 0.5)],
    ]);
    g.fillRect(-R, -R, R * 2, R * 2);
  });
  const FULL = 760,
    FLAT = 1010;
  let level = 1.1;
  const over = (t) => (g) => {
    if (level > 1.05) return;
    const { a, b } = shape,
      top = (x) =>
        level * b +
        (Math.sin(x * 4.3 + t / 330) * 0.05 +
          Math.sin(x * 9 - t / 260) * 0.018 +
          0.13 * x * x * (1 - 2 * smooth(span(t, 300, FULL)))) *
          R;
    g.save();
    g.beginPath();
    g.moveTo(-a - 2, b + 2);
    for (let i = 0; i <= 40; i++)
      g.lineTo(lerp(-a - 2, a + 2, i / 40), top(i / 20 - 1));
    g.lineTo(a + 2, b + 2);
    g.closePath();
    g.clip();
    putAt(g, lying, 0, level * b - R * 0.12);
    putAt(g, round, 0, 0, { sx: a / R, sy: b / R, o: shape.full });
    g.restore();
    // Its crest catches the light.
    g.lineWidth = R * 0.028;
    g.strokeStyle = tone(band, 0.55, 0.9);
    g.beginPath();
    for (let i = 0; i <= 40; i++)
      g.lineTo(lerp(-a - 2, a + 2, i / 40), top(i / 20 - 1) + R * 0.01);
    g.stroke();
  };
  const shown = new Promise((r) => setTimeout(r, FLAT - 40)).then(() =>
    settle(layer, 180),
  );
  await Promise.race([
    frames(back.cv, FLAT + 600, (t, dt, sec) => {
      // It swells a little, then sinks to the card's height as its sides go out.
      const come = old ? 1 : easeBack(span(t, 0, 200)),
        q = span(t, 560, FLAT),
        flat = q < 1 ? easeBack(q) : 1,
        puff = 1 + 0.04 * Math.sin(Math.PI * span(t, 300, 640));
      shape.a = lerp(R * puff, w / 2, flat) * come;
      shape.b = lerp(R * puff, h / 2, flat) * come;
      shape.r = Math.min(
        shape.a,
        shape.b,
        lerp(R * puff, corner, clamp(flat, 0, 1) ** 2),
      );
      shape.y = 0;
      tint.q = smooth(span(t, 0, 300));
      shape.storm = lerp(shape.storm, 0.8, 0.1);
      shape.glass = 1 - smooth(span(t, 520, 640));
      shape.rim = smooth(span(t, 520, 640)) * (1 - smooth(span(t, 720, FLAT)));
      shape.full = 1 - smooth(span(t, 640, FLAT - 40));
      level = lerp(1.1, -1.25, smooth(span(t, 130, FULL)));
      ball.blow(t, sec, 1.15);
      for (const p of snow) {
        // The storm sinks: what comes to the lying snow stays in it.
        p.y += sec * 0.5 * span(t, 100, 500);
        if (p.y > level) p.gone = true;
      }
      ball.draw(t, { tint, over: over(t) });
    }),
    shown,
  ]);
  await shown;
  [back, front].forEach((f) => f.cv.remove());
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.035,1.02)", offset: 0.4 },
      { transform: "scale(1)" },
    ],
    { duration: 240, easing: "ease-in-out" },
  );
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    r = H * 0.088;
  const inside = paintInside(r, k),
    glass = paintGlass(r, k),
    base = paintBase(r, k),
    inks = [WHITE, WHITE, WHITE, ...bands.map((b) => rgbOf(tone(b, 0.35)))],
    flecks = inks.map((c) => paintFleck(c)),
    // Drifts of fine snow in the air, faint enough to leave the stage green.
    gust = pic(400, 400, 200, 200, 1, (q) => {
      for (let i = 0; i < 70; i++) {
        const a = rnd(0, TAU),
          d = rnd(70, 140),
          s = rnd(20, 58);
        q.save();
        q.translate(Math.cos(a) * d, Math.sin(a) * d);
        q.rotate(a);
        q.scale(0.42, 1);
        q.fillStyle = rad(q, 0, 0, 0, 0, 0, s, [
          [0, `rgba(${WHITE},.13)`],
          [1, `rgba(${WHITE},0)`],
        ]);
        q.fillRect(-s, -s, s * 2, s * 2);
        q.restore();
      }
    }),
    crystals = ["#f4fafc", "#cfe0e6", tone(bands.at(-1), 0.45)].map((c) =>
      pic(60, 60, 30, 30, k, (q) => {
        q.strokeStyle = c;
        q.lineCap = "round";
        snowflake(q, 0, 0, 26);
      }),
    );
  // The storm goes round all the cards together.
  const x0 = Math.min(...cards.map((c) => c.x - c.w / 2)),
    x1 = Math.max(...cards.map((c) => c.x + c.w / 2)),
    y0 = Math.min(...cards.map((c) => c.y - c.h / 2)),
    y1 = Math.max(...cards.map((c) => c.y + c.h / 2)),
    cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    rx = (x1 - x0) / 2,
    ry = (y1 - y0) / 2;
  const flakes = Array.from({ length: 380 }, (_, i) => {
    const z = Math.random();
    return {
      z,
      far: rnd(1.02, 2.3) + 0.15 * z,
      a: rnd(0, TAU),
      sp: rnd(1.5, 2.5) * (0.7 + 0.5 * z),
      ph: rnd(0, TAU),
      s: H * (0.0026 + 0.0075 * z ** 2),
      pic: flecks[i % flecks.length],
      crystal: i % 7 === 0 && crystals[(i / 7) % crystals.length],
      from: rnd(0, 320),
    };
  });
  const globes = [
    [0.1, 0.77, 1.1],
    [0.235, 0.25, 0.8],
    [0.895, 0.74, 1.15],
    [0.77, 0.21, 0.72],
    [0.055, 0.36, 0.7],
    [0.955, 0.4, 0.66],
  ].map(([x, y, z], i) => ({
    x: x * W,
    y: y * H,
    z,
    from: 60 + i * 95,
    ph: rnd(0, TAU),
    snow: Array.from({ length: 26 }, () => ({
      a: rnd(0, TAU),
      r: Math.sqrt(rnd(0, 0.8)),
      s: r * rnd(0.02, 0.055),
      sp: rnd(4, 8),
    })),
  }));
  // How high the snow lies along a card's top, in humps.
  const heaps = cards.map(() =>
    Array.from({ length: 3 }, () => [rnd(4, 15), rnd(0, TAU)]),
  );
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const blow = smooth(span(t, 0, 350)) * out,
      wind = 1 + 1.4 * (1 - easeOut(span(t, 0, 900)));
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(cx, cy);
      g.scale((rx + H * 0.36) / 150, (ry + H * 0.24) / 150);
      putAt(g, gust, 0, 0, {
        a: t / (420 + i * 150) + i * 2.1,
        sx: 0.9 + 0.22 * i,
        o: blow * 0.62,
      });
      g.restore();
    }
    const drawFlake = (p) => {
      p.a += p.sp * wind * sec;
      const far = p.far + 0.08 * Math.sin(t / 300 + p.ph),
        x = cx + Math.cos(p.a) * (rx + H * 0.62 * (far - 1)) * 1.06,
        y = cy + Math.sin(p.a) * (ry + H * 0.36 * (far - 1)) * 1.12,
        o = smooth(span(t, p.from, p.from + 260)) * out;
      if (p.crystal)
        return putAt(g, p.crystal, x, y, {
          a: p.ph + t / 420,
          sx: (H * (0.012 + 0.018 * p.z)) / 30,
          o: o * 0.9,
        });
      // Drawn out along its way.
      const long = p.s * (1 + 1.6 * wind);
      g.save();
      g.globalAlpha = o * (0.5 + 0.5 * p.z);
      g.translate(x, y);
      g.rotate(Math.atan2(Math.cos(p.a) * ry, -Math.sin(p.a) * rx));
      g.drawImage(p.pic.cv, -long, -p.s, long * 2, p.s * 2);
      g.restore();
    };
    for (const p of flakes) if (p.z < 0.55) drawFlake(p);
    for (const q of globes) {
      const up = span(t, q.from, q.from + 420),
        go = smooth(span(t, 1560 + q.from * 0.5, 1980));
      if (!up || go === 1) continue;
      const rock =
          Math.sin(t / 105 + q.ph) * 0.2 * Math.exp(-(t - q.from) / 900) +
          Math.sin(t / 380 + q.ph) * 0.05,
        bob = Math.sin(t / 260 + q.ph) * H * 0.012;
      g.save();
      g.globalAlpha = Math.min(1, up * 3) * (1 - go);
      g.translate(
        q.x,
        q.y + bob + lerp(H * 0.16, 0, easeBack(up)) + go * H * 0.05,
      );
      g.rotate(rock);
      g.scale(q.z, q.z);
      put(g, inside, 0, 0);
      for (const p of q.snow) {
        p.a += p.sp * sec * (0.35 + Math.exp(-(t - q.from) / 700));
        g.drawImage(
          flecks[0].cv,
          Math.cos(p.a) * p.r * r - p.s,
          Math.sin(p.a) * p.r * r - p.s,
          p.s * 2,
          p.s * 2,
        );
      }
      put(g, glass, 0, 0);
      put(g, base, 0, r * 0.9);
      g.restore();
    }
    for (const p of flakes) if (p.z >= 0.55) drawFlake(p);
    // Snow heaps up on the top edge of the cards.
    const deep = H * 0.034 * easeOut(span(t, 200, 1500)) * smooth(out);
    if (deep > 0.4)
      cards.forEach((c, i) => {
        const L = c.x - c.w / 2 + c.r * 0.5,
          long = c.w - c.r,
          top = c.y - c.h / 2,
          hump = (u) =>
            deep *
            Math.sin(Math.PI * u) ** 0.6 *
            heaps[i].reduce(
              (s, [f, ph]) => s + 0.13 * Math.sin(u * f + ph),
              0.8,
            );
        g.beginPath();
        g.moveTo(L, top + 3);
        for (let j = 0; j <= 44; j++)
          g.lineTo(L + (long * j) / 44, top - hump(j / 44));
        g.lineTo(L + long, top + 3);
        g.closePath();
        g.globalAlpha = 1;
        g.fillStyle = lin(g, 0, top - deep * 1.2, 0, top, [
          [0, "#ffffff"],
          [0.55, "#e6eff4"],
          [1, "#a9c0cc"],
        ]);
        g.fill();
      });
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
