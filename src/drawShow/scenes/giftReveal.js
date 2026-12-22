// After the presents: the number rises out of its box, which sinks away into the snow. For
// its colour it is given a present of its own: a box in the band colour springs up behind it,
// the lid with its gold bow drops on, it shakes as the ones in the scene did, and the lid
// flies off and leaves the front of the box, the card. The celebration is a row of presents
// along the bottom of the stage that hop, pop open and throw paper and curls of ribbon.
import {
  giftWraps,
  paintBody,
  paintBow,
  paintInside,
  paintLid,
} from "../giftPile.js";
import { clamp, easeOut, flying, pick, put, rnd, TAU } from "../paintKit.js";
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

const GOLD = ["#a87a30", "#efd08a", "#fff6da"];

function carry(o) {
  travel(o, { peak: 1.15, up: 0.16 });
  // A little of the light and the paper of the box goes along.
  const f = field(o.card, o.number, { pad: 1.1, k: 1 }),
    air = flying(f.g, f.em * 5);
  let left = 0;
  frames(f.cv, o.ms + 350, (t, dt) => {
    f.wipe();
    for (left += dt; left > 0 && t < o.ms * 0.7; left -= 34) {
      const x = rnd(-0.55, 0.55) * f.w,
        y = rnd(-0.3, 0.6) * f.h;
      air.add(
        Math.random() < 0.5
          ? {
              k: "glint",
              x,
              y,
              vx: 0,
              vy: f.em * 0.3,
              fall: 0,
              a: rnd(-0.2, 0.2),
              s: f.em * rnd(0.05, 0.12),
              c: "#fffdf4",
              life: rnd(260, 520),
            }
          : {
              k: "paper",
              x,
              y,
              vx: rnd(-1, 1) * f.em,
              vy: rnd(-0.6, 0.6) * f.em,
              fall: f.em * 3,
              a: rnd(0, TAU),
              va: rnd(-5, 5),
              sp: rnd(6, 12),
              s: f.em * rnd(0.02, 0.04),
              c: pick(["#ffffff", "#f3ece0", "#efd08a"]),
              life: rnd(380, 700),
            },
      );
    }
    air.step(dt);
  }).then(() => f.cv.remove());
}

/** The boxes duck as the number leaves them, and sink out of sight. */
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1, easing: "ease-out" },
      {
        transform: "translateY(-1.5%)",
        opacity: 1,
        offset: 0.18,
        easing: "cubic-bezier(.5,0,.8,.5)",
      },
      { transform: "translateY(34%)", opacity: 0 },
    ],
    { duration: ms * 0.78, fill: "forwards" },
  );

const UP = 270, // the box stands
  LID = 450, // its lid is on
  POP = 820, // and off again
  DONE = 1000;
async function color({ card, number, layer, band, cards }) {
  layer.style.opacity = 0;
  const many = cards.length > 1,
    // Under another line of cards the lid keeps low, off their numbers.
    low = card.offsetTop > cards[0].offsetTop + 8,
    f = field(card, number, {
      pad: { l: 1.2, r: 1.2, t: many ? 1.5 : 2.3, b: 0.8 },
      k: many ? 1.5 : undefined,
    }),
    { g, w, h, em, corner, k } = f,
    air = flying(g, em * 5),
    // The lid: its rim, what is seen of its top, and how far it reaches past the box.
    rim = h * 0.2,
    top = h * 0.13,
    over = em * 0.07,
    side = Math.random() < 0.5 ? -1 : 1;
  const sheen = (g, y0, y1, x0 = -w / 2, x1 = w / 2) => {
    g.fillStyle = lin(g, x0, 0, x1, 0, [
      [0, tone(band, -0.5, 0.55)],
      [0.1, tone(band, -0.3, 0.12)],
      [0.3, tone(band, 0.8, 0.34)],
      [0.52, tone(band, 0.5, 0)],
      [1, tone(band, -0.5, 0.5)],
    ]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  // The ribbon round the lid, gold as the frame of the card will be.
  const rib = em * 0.24,
    goldAcross = (g) =>
      lin(g, -rib / 2, 0, rib / 2, 0, [
        [0, GOLD[0]],
        [0.15, GOLD[1]],
        [0.4, GOLD[2]],
        [0.6, GOLD[1]],
        [1, GOLD[0]],
      ]);
  // What stays the card is flat; the satin on it is a picture of its own, and fades.
  const satin = pic(w, h, w / 2, h / 2, k, (g) => {
    sheen(g, -h / 2, h / 2);
    g.fillStyle = lin(g, 0, -h / 2, 0, h / 2, [
      [0, tone(band, -0.6, 0.5)],
      [0.3, tone(band, -0.6, 0)],
      [0.7, tone(band, -0.6, 0.05)],
      [1, tone(band, -0.6, 0.5)],
    ]);
    g.fillRect(-w / 2, -h / 2, w, h);
  });
  const lid = pic(w + em, h + em, w / 2 + em / 2, h * 0.7 + em / 2, k, (g) => {
    const L = w / 2 + over,
      B = L - em * 0.16;
    // The top, seen a little from above.
    g.beginPath();
    g.moveTo(-L, 0.5);
    g.lineTo(-B, -top);
    g.lineTo(B, -top);
    g.lineTo(L, 0.5);
    g.fillStyle = lin(g, -L, 0, L, 0, [
      [0, tone(band, 0.12)],
      [0.35, tone(band, 0.5)],
      [1, tone(band, 0.1)],
    ]);
    g.fill();
    g.beginPath();
    g.moveTo(-rib / 2, 0.5);
    g.lineTo(-rib * 0.42, -top);
    g.lineTo(rib * 0.42, -top);
    g.lineTo(rib / 2, 0.5);
    g.fillStyle = GOLD[2];
    g.fill();
    // Its rim, and the shadow it throws on the box.
    g.fillStyle = lin(g, 0, rim, 0, rim + em * 0.12, [
      [0, "rgba(30,12,0,.42)"],
      [1, "rgba(30,12,0,0)"],
    ]);
    g.fillRect(-w / 2, rim, w, em * 0.12);
    g.save();
    g.beginPath();
    g.roundRect(-L, 0, 2 * L, rim, [0, 0, em * 0.04, em * 0.04]);
    g.fillStyle = band;
    g.fill();
    g.clip();
    sheen(g, 0, rim, -L, L);
    g.fillStyle = goldAcross(g);
    g.fillRect(-rib / 2, 0, rib, rim);
    g.fillStyle = lin(g, 0, 0, 0, rim, [
      [0, "rgba(255,255,255,.4)"],
      [0.12, "rgba(255,255,255,.05)"],
      [0.6, "rgba(0,0,0,0)"],
      [1, "rgba(40,16,0,.3)"],
    ]);
    g.fillRect(-L, 0, 2 * L, rim);
    g.restore();
    g.translate(0, -top * 0.62);
    paintBow(g, GOLD, em * 1.5);
  });
  // Light out of the open box, upwards and to the sides.
  const light = pic(w * 1.5, em * 1.5, w * 0.75, em * 1.3, 0.5, (g) => {
    g.scale(1, (em * 1.3) / (w * 0.72));
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, w * 0.72, [
      [0, "rgba(255,246,220,.85)"],
      [0.4, "rgba(255,240,205,.32)"],
      [1, "rgba(255,240,205,0)"],
    ]);
    g.fillRect(-w, -w, w * 2, w);
  });

  let stood = false,
    popped = false,
    settled = false;
  const mouth = -h / 2;
  const step = (t, dt) => {
    f.wipe();
    const late = 1 - smooth(span(t, POP, DONE - 40));
    // The front of the box springs up from its foot.
    const up = t < UP ? Math.max(0.02, easeBack(span(t, 0, UP))) : 1;
    if (!settled) {
      if (t > POP)
        putAt(g, light, 0, mouth + em * 0.05, {
          sx: 0.7 + 0.3 * easeOut(span(t, POP, POP + 200)),
          o: 1 - span(t, POP + 60, POP + 420),
        });
      g.save();
      g.translate(0, h / 2);
      g.scale(1.06 - 0.06 * Math.min(1, up), up);
      g.translate(0, -h / 2);
      g.shadowColor = "rgba(6,31,26,.4)";
      g.shadowBlur = 0.2 * em * k;
      g.shadowOffsetY = 0.08 * em * k;
      cardPath(g, w, h, corner * lerp(0.35, 1, 1 - late));
      g.fillStyle = band;
      g.fill();
      g.shadowColor = "transparent";
      g.clip();
      putAt(g, satin, 0, 0, { o: late });
      g.restore();
    }
    if (!stood) {
      stood = true;
      for (let i = 0; i < 16; i++) {
        const m = i % 2 ? 1 : -1;
        air.add({
          k: "puff",
          x: m * w * rnd(0.1, 0.5),
          y: h / 2,
          vx: m * em * rnd(0.4, 2.4),
          vy: -em * rnd(0.1, 0.9),
          s: em * rnd(0.12, 0.27),
          life: rnd(320, 620),
          fall: em * 1.2,
        });
      }
    }
    // The lid drops on, rattles with the light getting out under it, and is thrown off.
    if (t > UP - 110 && t < POP) {
      const q = span(t, UP - 110, LID),
        p = span(t, LID + 60, POP - 40),
        fall = 1 - q * q,
        rattle = Math.abs(Math.sin(t / 31)) * p * em * 0.09;
      if (p > 0) {
        g.save();
        g.translate(0, mouth + rim * 0.9);
        g.scale(1, 0.13);
        g.globalAlpha = p * 0.95;
        g.fillStyle = rad(g, 0, 0, 0, 0, 0, w * 0.62, [
          [0, "rgba(255,248,226,1)"],
          [0.55, "rgba(255,244,214,.5)"],
          [1, "rgba(255,244,214,0)"],
        ]);
        g.fillRect(-w, -w, w * 2, w * 2);
        g.restore();
      }
      putAt(
        g,
        lid,
        0,
        mouth - over - fall * em * (low ? 0.4 : many ? 1 : 1.7) - rattle,
        {
          a: side * (fall * 0.2 + Math.sin(t / 29) * p * 0.022),
          o: Math.min(1, q * 5),
        },
      );
    } else if (t >= POP) {
      const u = (t - POP) / 1000,
        gone = low
          ? span(t, POP + 30, POP + 190)
          : span(t, POP + 90, POP + 330);
      putAt(
        g,
        lid,
        side * u * em * 3.4,
        mouth - em * (low ? 3 : many ? 5.2 : 7.6) * u + em * 9 * u * u,
        { a: side * u * 2.6, sx: 1 - 0.25 * gone, o: 1 - gone },
      );
      if (!popped) {
        popped = true;
        const tints = [
          band,
          tone(band, 0.45),
          tone(band, -0.25),
          GOLD[1],
          "#fff6dd",
          "#ffffff",
        ];
        for (let i = 0; i < (many ? 34 : 64); i++) {
          const a = -TAU / 4 + rnd(-1.15, 1.15),
            v = em * rnd(2.5, 8.5) * (many ? 0.75 : 1);
          air.add({
            k: i % 6 ? "paper" : "flake",
            x: rnd(-0.45, 0.45) * w,
            y: mouth,
            vx: Math.cos(a) * v * 1.2,
            vy: Math.sin(a) * v,
            drag: 2.8,
            a: rnd(0, TAU),
            va: rnd(-6, 6),
            sp: rnd(6, 13),
            s: em * rnd(0.025, 0.05),
            c: pick(tints),
            life: rnd(550, 1000),
            fall: em * 5,
          });
        }
      }
    }
    air.step(dt);
  };
  frames(f.cv, DONE + 850, step).then(() => f.cv.remove());

  // The number is on the front of the box and does all it does.
  const at = (ms) => ms / DONE;
  const jolt = (y, x, sy, a = 0) =>
    `translateY(${y * em}px) rotate(${a}deg) scale(${x}, ${sy})`;
  const shake = Array.from({ length: 9 }, (_, i) => {
    const p = (i + 1) / 9;
    return {
      offset: at(lerp(LID + 120, POP - 70, p)),
      transform: jolt(-0.03 * p * (i % 2), 1, 1, (i % 2 ? 1 : -1) * 2.1 * p),
    };
  });
  card.animate(
    [
      { transform: jolt(0, 1, 1) },
      { offset: at(120), transform: jolt(-0.06, 1.01, 1.03) },
      { offset: at(LID - 10), transform: jolt(0, 1, 1) },
      { offset: at(LID + 45), transform: jolt(0.05, 1.045, 0.93) },
      { offset: at(LID + 110), transform: jolt(-0.02, 0.99, 1.02) },
      ...shake,
      { offset: at(POP - 15), transform: jolt(0.05, 1.05, 0.92) },
      { offset: at(POP + 75), transform: jolt(-0.1, 0.97, 1.08) },
      { offset: at(POP + 140), transform: jolt(0.01, 1.02, 0.985) },
      { offset: 1, transform: jolt(0, 1, 1) },
    ],
    { duration: DONE, easing: "linear" },
  );
  await settle(layer, 160, DONE - 60);
  settled = true;
  await new Promise((r) => setTimeout(r, 160));
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    s = Math.min(H * 0.24, W * 0.135),
    air = flying(g, H),
    curls = [],
    tints = [GOLD[1], "#fff6dd", ...bands.map((b) => tone(b, 0.2))],
    n = 6;
  const wraps = [...giftWraps(5), ...giftWraps(5)],
    places = [0.07, 0.2, 0.345, 0.655, 0.8, 0.93],
    order = [2, 0, 4, 1, 5, 3];
  const boxes = Array.from({ length: n }, (_, i) => ({
    x: places[i] * W,
    s: s * [1, 0.82, 0.92, 0.88, 0.8, 1.04][i],
    body: paintBody(wraps[i], s, k),
    inside: paintInside(wraps[i], s, k),
    lid: paintLid(wraps[i], s, k),
    t0: i * 45,
    pop: 330 + order[i] * 115,
    side: i < n / 2 ? -1 : 1,
    off: false,
  }));
  const burst = (b, y) => {
    for (let i = 0; i < 26; i++) {
      const a = -TAU / 4 + rnd(-0.5, 0.5),
        v = rnd(0.7, 2.5) * H;
      air.add({
        k: i % 6 ? "paper" : "flake",
        x: b.x + rnd(-0.25, 0.25) * b.s,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        drag: 2.4,
        a: rnd(0, TAU),
        va: rnd(-6, 6),
        sp: rnd(6, 13),
        s: H * rnd(0.005, 0.01),
        c: pick(tints),
        life: rnd(900, 1500),
        fall: H * 0.75,
      });
    }
    for (let i = 0; i < 4; i++) {
      const a = -TAU / 4 + rnd(-0.42, 0.42);
      curls.push({
        x: b.x,
        y,
        vx: Math.cos(a) * H * rnd(1.5, 2.4),
        vy: Math.sin(a) * H * rnd(1.5, 2.4),
        a: rnd(0, TAU),
        va: rnd(-3, 3),
        long: H * rnd(0.09, 0.15),
        c: pick(tints),
        ph: rnd(0, TAU),
        age: 0,
      });
    }
  };
  // A curl of ribbon: a helix seen from the side, its back darker than its face.
  const curl = (c, out) => {
    const N = 26,
      r = H * 0.014,
      wide = H * 0.0085,
      at = (i) => {
        const u = i / N,
          p = u * TAU * 2.6 + c.ph + c.age / 160;
        return [(u - 0.5) * c.long + Math.sin(p) * r * 0.7, Math.cos(p) * r, p];
      };
    g.save();
    g.globalAlpha = out * clamp((1500 - c.age) / 350, 0, 1);
    g.translate(c.x, c.y);
    g.rotate(c.a);
    g.lineCap = "round";
    for (const back of [true, false])
      for (let i = 0; i < N; i++) {
        const [x, y, p] = at(i),
          [x1, y1] = at(i + 1);
        if (Math.sin(p) < 0 !== back) continue;
        g.strokeStyle = c.c;
        g.lineWidth = wide * (0.45 + 0.55 * Math.abs(Math.sin(p)));
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x1, y1);
        g.stroke();
        if (back) {
          g.strokeStyle = "rgba(20,10,0,.35)";
          g.stroke();
        }
      }
    g.restore();
  };
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const c of curls) {
      c.age += dt;
      if (c.age > 1500) continue;
      const e = Math.exp(-2.3 * sec);
      c.vx *= e;
      c.vy = c.vy * e + H * 0.8 * sec;
      c.x += c.vx * sec;
      c.y += c.vy * sec;
      c.a += c.va * sec;
      curl(c, out);
    }
    g.save();
    g.globalAlpha = out;
    for (const b of boxes) {
      const since = t - b.t0;
      if (since < 0) continue;
      const z = b.s / s,
        p = t - b.pop,
        come = span(since, 0, 260),
        leave = smooth(span(t, o.ms - 420, o.ms)),
        // Up into the picture, a crouch before the lid goes, and a jump after it.
        hush = p < 0 ? span(p, -110, 0) : 0,
        jump = p > 0 ? Math.exp(-p / 130) * Math.cos(p / 50) * 0.15 : 0,
        y = H * 1.0 + b.s * (0.75 * (1 - easeBack(come)) + leave * 0.8),
        sy = z * (1 - 0.13 * hush + jump),
        sx = z * (1 + 0.07 * hush - jump * 0.55),
        shake =
          p < 0 ? Math.sin(t / 24) * 0.05 * span(p, -260, -90) * (1 - hush) : 0;
      if (p > 0 && !b.off) {
        b.off = true;
        burst(b, y - b.s * 0.58);
      }
      g.save();
      g.translate(b.x, y);
      g.rotate(shake);
      g.scale(sx, sy);
      if (p > 0) put(g, b.inside, 0, 0);
      put(g, b.body, 0, 0);
      if (p <= 0) put(g, b.lid, 0, -0.625 * s);
      g.restore();
      if (p > 0) {
        const u = p / 1000;
        putAt(
          g,
          b.lid,
          b.x + b.side * u * H * 0.3,
          y - 0.625 * b.s - H * 1.35 * u + H * 1.7 * u * u,
          { a: b.side * u * 4.2, sx: z },
        );
      }
    }
    g.restore();
    air.step(dt);
  });
}

export const reveal = { carry, exit, color, cheer, gap: 100 };
