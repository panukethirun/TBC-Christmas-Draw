// After the searchlight: the enamel plate comes to the centre and the house stays dark round
// it, the beam never off the number. For the colour four more lamps strike, each with a
// stencil of stars or snow crystals in it and light of the band colour; their pools cross on
// the plate and close in on it till it is the card. The celebration is the whole light rig:
// beams sweep the stage and stars and crystals of light glide over it.
import { easeInOut, rnd, snowflake, TAU } from "../paintKit.js";
import {
  disc,
  easeBack,
  lerp,
  lin,
  pic,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";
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
import { paintPlate, plateSize } from "./spotlight.js";

const WARM = "255,244,214";
/** "r,g,b" of a "rgba(…)" colour. */
const rgbOf = (c) => c.match(/\d+,\d+,\d+/)[0];

/** A beam from 0, 0 along x, 400 long and 200 wide at its end. */
const paintBeam = (rgb, a) =>
  pic(400, 220, 0, 110, 1, (g) => {
    for (let i = 0; i < 24; i++) {
      const q = 1 - i / 24;
      g.fillStyle = lin(g, 0, 0, 400, 0, [
        [0, `rgba(${rgb},${a})`],
        [0.6, `rgba(${rgb},${a * 0.45})`],
        [1, `rgba(${rgb},0)`],
      ]);
      g.beginPath();
      g.moveTo(0, -3 * q);
      g.lineTo(400, -100 * q);
      g.lineTo(400, 100 * q);
      g.lineTo(0, 3 * q);
      g.fill();
    }
  });
function star(g, x, y, r, a = 0, n = 5, waist = 0.45) {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const v = a + (i / (n * 2)) * TAU,
      q = i % 2 ? r * waist : r;
    g.lineTo(x + Math.sin(v) * q, y - Math.cos(v) * q);
  }
  g.closePath();
}
/** What a lamp with a stencil in it throws: a pool 100 in radius with light shapes in it. */
const paintPool = (rgb, bright, kind, k, ground = 0.3) =>
  pic(220, 220, 110, 110, k, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, 100, [
      [0, `rgba(${rgb},${ground})`],
      [0.78, `rgba(${rgb},${ground * 0.8})`],
      [0.93, `rgba(${rgb},${ground * 0.5})`],
      [1, `rgba(${rgb},0)`],
    ]);
    disc(g, 0, 0, 100);
    g.fill();
    // The edge of a lens throws a faint rainbow's rim of its own.
    g.strokeStyle = `rgba(${bright},.3)`;
    g.lineWidth = 1.6;
    disc(g, 0, 0, 92);
    g.stroke();
    g.fillStyle = g.strokeStyle = `rgba(${bright},.9)`;
    g.shadowColor = `rgba(${bright},.8)`;
    g.shadowBlur = 5 * k;
    g.lineCap = "round";
    if (kind === "flake") {
      snowflake(g, 0, 0, 46);
      for (let i = 0; i < 6; i++) {
        const a = ((i + 0.5) / 6) * TAU;
        star(g, Math.sin(a) * 68, -Math.cos(a) * 68, 10, a);
        g.fill();
      }
    } else {
      star(g, 0, 0, 40);
      g.fill();
      for (let i = 0; i < 5; i++) {
        const a = ((i + 0.5) / 5) * TAU;
        snowflake(g, Math.sin(a) * 66, -Math.cos(a) * 66, 14);
      }
    }
  });

/** The plate with the number, and the dark house with the first lamp still on it. */
function makeRig(card, number, rv) {
  const f = field(card, number, { pad: { l: 2.8, r: 2.8, t: 3.4, b: 1.8 } }),
    { em, k } = f,
    len = number.textContent.trim().length;
  const dark = document.createElement("div");
  dark.className = "cx";
  dark.style.cssText = `left:50%;top:50%;width:${em * 16}px;height:${em * 10}px;translate:-50% -50%;z-index:-2;opacity:0;background:radial-gradient(${em * 2.5}px ${em * 1.6}px,#030c0966,#030c09d9)`;
  card.append(dark);
  const rig = {
    f,
    dark,
    size: plateSize(em, len),
    beam: paintBeam(WARM, 0.03),
    // The scene's own pictures of the plate, as large as the number is here.
    plate: rv?.plate ?? paintPlate(em, len, k),
    shade: rv?.shade,
    scale: rv ? em / rv.F : 1,
    draw(o, lamp) {
      f.wipe();
      const { g } = f;
      const y = -3.3 * em;
      putAt(g, rig.beam, 0, y, {
        a: TAU / 4,
        sx: (3.5 * em) / 400,
        sy: (rig.size.w * 0.6) / 100,
        o: lamp,
      });
      if (rig.shade)
        putAt(g, rig.shade, em * 0.06, em * 0.12, {
          sx: rig.scale,
          o: 0.9 * o,
        });
      putAt(g, rig.plate, 0, 0, { sx: rig.scale, o });
    },
  };
  f.cv.rig = rig;
  return rig;
}

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  travel(o, { peak: 1.1, up: 0.05, turn: -1.6, at: 0.5 });
  if (rv) rv.gone = true;
  const rig = makeRig(card, number, rv);
  rig.dark.style.opacity = 1;
  rig.dark.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }],
    {
      duration: ms * 0.8,
    },
  );
  const gone = () => (rig.f.cv.remove(), rig.dark.remove());
  frames(rig.f.cv, ms + 1500, (t) => {
    if (!rig.taken) rig.draw(1, smooth(span(t, ms * 0.25, ms * 0.8)));
  }).then(() => rig.taken || gone());
}
/** The wall with its plates sinks into the dark of the house. */
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }],
    {
      duration: ms * 0.86,
      fill: "forwards",
      easing: "ease-in-out",
    },
  );

async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll(".cx")].find((e) => e.rig)?.rig,
    rig = old ?? makeRig(card, number),
    { f, dark, size } = rig,
    { g, w, h, em, corner, k } = f;
  rig.taken = true;
  dark.style.opacity = 1;
  if (!old) dark.animate([{ opacity: 0 }, { opacity: 1 }], 250);
  const light = rgbOf(tone(band, 0.16)),
    bright = rgbOf(tone(band, 0.6)),
    beam = paintBeam(light, 0.05),
    pools = ["flake", "star"].map((q) => paintPool(light, bright, q, 2 * k)),
    // The same shapes for the enamel, without the pool.
    marks = ["flake", "star"].map((q) => paintPool(light, bright, q, 2 * k, 0));
  // Four lamps along the top; their pools start far apart and meet on the plate.
  const lamps = [
    { x: -2.6, from: [-2.9, 1.1], to: [-0.72, 0.06], turn: 1.5, at: 0 },
    { x: 2.6, from: [2.9, 1.2], to: [0.74, -0.06], turn: -1.7, at: 60 },
    { x: -1.1, from: [2.3, -1.6], to: [0.22, 0.1], turn: 1.9, at: 130 },
    { x: 1.1, from: [-2.4, -1.5], to: [-0.24, -0.1], turn: -1.4, at: 190 },
  ].map((q, i) => ({ ...q, kind: i % 2 }));
  const MEET = 470,
    FLAT = 900;
  const face = lin(g, 0, -h / 2, 0, h / 2, [
    [0, tone(band, 0.1)],
    [0.45, band],
    [1, tone(band, -0.08)],
  ]);
  const shown = new Promise((r) => setTimeout(r, FLAT)).then(() => {
    dark.style.opacity = 0;
    dark.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 330,
      easing: "ease-in-out",
    });
    return settle(layer, 180);
  });
  await Promise.race([
    frames(f.cv, FLAT + 330, (t) => {
      const tight = easeInOut(span(t, 600, FLAT - 40)),
        off = 1 - smooth(span(t, FLAT - 60, FLAT + 260)),
        // How far the plate has turned into the card.
        form = smooth(span(t, 630, FLAT - 60));
      rig.draw(1 - span(t, 620, 760), 1 - smooth(span(t, 60, 420)));
      const spots = lamps.map((q) => {
        const on = smooth(span(t, q.at, q.at + 130)),
          u = span(t, q.at + 60, q.at + MEET + 60),
          way = u < 1 ? easeBack(smooth(u)) : 1;
        return {
          ...q,
          on: on * off,
          strike: 1 + 0.35 * (1 - on),
          near: smooth(span(t, q.at + MEET * 0.5, q.at + MEET)),
          px: lerp(q.from[0], q.to[0], way) * em,
          py:
            (lerp(q.from[1], q.to[1], way) -
              Math.sin(Math.PI * u) * 0.35 * q.from[1]) *
            em,
          r: lerp(1.12, 0.98, u) * em,
          a: (q.turn * t) / 900,
        };
      });
      g.save();
      g.globalCompositeOperation = "lighter";
      for (const q of spots) {
        const x = q.x * em,
          y = -3.35 * em,
          // Closing in: every beam comes to cover its own part of the card.
          px = lerp(q.px, q.to[0] * em * 0.8, tight),
          py = lerp(q.py, 0, tight),
          r = lerp(q.r, h * 0.44, tight);
        putAt(g, beam, x, y, {
          a: Math.atan2(py - y, px - x),
          sx: Math.hypot(px - x, py - y) / 400,
          sy: r / 100,
          o: q.on * lerp(1, 0.7, tight),
        });
      }
      g.restore();
      // On the plate their light adds up until its enamel is the band colour.
      const sum = spots.reduce((s, q) => s * (1 - 0.5 * q.near * q.on), 1),
        a = Math.max(1 - sum, smooth(span(t, 440, 620))),
        cw = lerp(size.w, w, form),
        ch = lerp(size.h, h, form),
        cr = lerp(size.h * 0.2, corner, form);
      // The pools on the wall behind, until the shutters have closed round the card.
      g.save();
      g.beginPath();
      g.rect(-9 * em, -9 * em, 18 * em, 18 * em);
      g.roundRect(-cw / 2, -ch / 2, cw, ch, cr);
      g.clip("evenodd");
      for (const q of spots)
        putAt(g, pools[q.kind], q.px, q.py, {
          a: q.a,
          sx: (q.r / 100) * q.strike * lerp(1, 0.86, tight),
          o: q.on * (1 - tight),
        });
      g.restore();
      g.save();
      if (t > 500) {
        // It glows round the edges as they close.
        g.globalAlpha = Math.sin(Math.PI * span(t, 500, FLAT + 160)) * 0.5;
        g.fillStyle = tone(band, 0.3, 0.075);
        for (let i = 9; i > 0; i--) {
          cardPath(g, cw, ch, cr, em * 0.022 * i);
          g.fill();
        }
      }
      g.globalAlpha = a;
      cardPath(g, cw, ch, cr);
      g.fillStyle = face;
      g.fill();
      g.clip();
      g.globalAlpha = 1;
      for (const q of spots)
        putAt(g, marks[q.kind], lerp(q.px, q.to[0] * em * 1.25, tight), q.py, {
          a: q.a,
          sx: (q.r / 100) * lerp(1, 0.72, tight),
          // Faint under the number, so that it stays the clearest thing there.
          o: q.on * lerp(0.46, 0.24, tight),
        });
      g.restore();
    }),
    shown.then(() => new Promise((r) => setTimeout(r, 160))),
  ]);
  f.cv.remove();
  dark.remove();
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.03)", offset: 0.4 },
      { transform: "scale(1)" },
    ],
    { duration: 240, easing: "ease-in-out" },
  );
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    tints = [
      WARM,
      ...bands.map((b) => rgbOf(tone(b, 0.2))),
      "236,206,140",
      "150,190,206",
      ...bands.map((b) => rgbOf(tone(b, 0.45))),
    ],
    beams = tints.map((c) => paintBeam(c, 0.034)),
    pools = tints.map((c, i) =>
      paintPool(
        c,
        i ? c : "255,252,238",
        i % 2 ? "star" : "flake",
        1.6 * k,
        0.2,
      ),
    );
  // Single shapes of light, as a turning stencil throws them.
  const shapes = tints.flatMap((c) =>
    [0, 1, 2].map((i) =>
      pic(60, 60, 30, 30, k, (q) => {
        q.fillStyle = q.strokeStyle = `rgb(${c})`;
        q.shadowColor = `rgba(${c},.9)`;
        q.shadowBlur = 6 * k;
        q.lineCap = "round";
        if (i === 0) snowflake(q, 0, 0, 20);
        else {
          star(
            q,
            0,
            0,
            i === 1 ? 19 : 22,
            0,
            i === 1 ? 5 : 4,
            i === 1 ? 0.45 : 0.2,
          );
          q.fill();
        }
      }),
    ),
  );
  const mote = pic(20, 20, 10, 10, 1, (q) => {
    q.fillStyle = rad(q, 0, 0, 0, 0, 0, 10, [
      [0, `rgba(${WARM},1)`],
      [0.4, `rgba(${WARM},.45)`],
      [1, `rgba(${WARM},0)`],
    ]);
    q.fillRect(-10, -10, 20, 20);
  });
  const mid = {
    x: cards.reduce((s, c) => s + c.x, 0) / cards.length,
    y: cards.reduce((s, c) => s + c.y, 0) / cards.length,
  };
  const N = 9,
    lamps = Array.from({ length: N }, (_, i) => ({
      x: W * (-0.04 + (1.08 * i) / (N - 1)),
      side: i / (N - 1) - 0.5,
      n: i % tints.length,
      ph: i * 0.7,
      from: 40 + Math.abs(i - (N - 1) / 2) * 75,
    }));
  // Rings of them round the cards, one turning against the other, wide as the stage is.
  const rings = [
    { r: 0.33, n: 13, s: 0.026, v: 0.75 },
    { r: 0.47, n: 19, s: 0.032, v: -0.55 },
    { r: 0.62, n: 25, s: 0.038, v: 0.42 },
  ].flatMap((q, j) =>
    Array.from({ length: q.n }, (_, i) => ({
      a: ((i + rnd(-0.2, 0.2)) / q.n) * TAU,
      r: q.r * rnd(0.94, 1.08),
      s: q.s * rnd(0.7, 1.25),
      v: q.v,
      pic: shapes[(i * 5 + j * 4) % shapes.length],
      turn: rnd(-2, 2),
      from: 160 + j * 170 + rnd(0, 160),
      ph: rnd(0, TAU),
    })),
  );
  const dust = Array.from({ length: 70 }, () => ({
    x: rnd(0, W),
    y: rnd(0, H),
    s: rnd(0.15, 0.5),
    ph: rnd(0, TAU),
  }));
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    // The house lights go down for it.
    const low = smooth(span(t, 0, 260)) * smooth(out);
    g.fillStyle = `rgba(3,12,9,${0.5 * low})`;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    for (const q of lamps) {
      const on = smooth(span(t, q.from, q.from + 160)) * out;
      if (!on) continue;
      // Up from the card, out over the stage, and to and fro across each other.
      const open = easeInOut(span(t, q.from, q.from + 700)),
        sway = Math.sin(t / 430 + q.ph * (q.side < 0 ? 1 : -1)),
        px =
          mid.x +
          lerp(q.side * W * 0.2, q.side * W * 1.05 + sway * W * 0.16, open),
        py =
          H * (0.62 + 0.26 * Math.cos(t / 520 + q.ph)) + (1 - open) * H * 0.1,
        y = -H * 0.09,
        r = H * (0.12 + 0.035 * Math.sin(t / 600 + q.ph)),
        long = Math.hypot(px - q.x, py - y);
      putAt(g, beams[q.n], q.x, y, {
        a: Math.atan2(py - y, px - q.x),
        sx: (long * 1.04) / 400,
        sy: r / 100,
        o: on,
      });
      putAt(g, pools[q.n], px, py, {
        a: t / 700 + q.ph,
        sx: r / 100,
        o: on * 0.75,
      });
    }
    for (const q of rings) {
      const on = smooth(span(t, q.from, q.from + 260)) * out;
      if (!on) continue;
      q.a += q.v * sec;
      const wide = lerp(0.7, 1, easeInOut(span(t, q.from, q.from + 700))),
        depth = Math.sin(q.a);
      putAt(
        g,
        q.pic,
        mid.x + Math.cos(q.a) * q.r * wide * H * 1.45,
        mid.y + depth * q.r * wide * H * 0.92,
        {
          a: q.turn * (t / 1000),
          sx: (q.s * H * (1 + 0.3 * depth)) / 21,
          o: on * (0.72 + 0.28 * Math.sin(t / 130 + q.ph)),
        },
      );
    }
    for (const q of dust)
      putAt(g, mote, q.x + Math.sin(t / 500 + q.ph) * 14, q.y - t * 0.014, {
        sx: q.s,
        o: low * (0.35 + 0.35 * Math.sin(t / 170 + q.ph)),
      });
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
