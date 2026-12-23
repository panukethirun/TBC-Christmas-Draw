// After the decoding machine: the columns with the locked digits slide out of the display and
// close up, while the signs above, below and beside them run off. For the colour coded cells
// shoot in from both sides, row by row, and lock round the number, each turning to the band
// colour, until the grid closes and the machine's line of light wipes it clean. The
// celebration is a rain of signs with rings of cells pulsing outwards from the card.
import { easeOut, pick, rnd } from "../paintKit.js";
import { SIGNS } from "./decode.js";
import {
  box,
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
  looseDigits,
} from "./revealKit.js";

const GLOW = "#8fc7aa";
/** The signs without digits, so that nothing can be taken for a number. */
const marks = () => Object.values(SIGNS);

/** A trail of n signs upwards from 0, 0, each s high, paler the further back. */
const paintTrail = (s, n, k, head, ink, draws) =>
  pic(s * 1.6, s * (n + 1), s * 0.8, s * (n + 0.4), k, (g) => {
    for (let i = n - 1; i >= 0; i--) {
      g.save();
      g.globalAlpha = (1 - i / n) ** 1.5;
      g.translate(0, -s * i);
      g.fillStyle = g.strokeStyle = i ? ink : head;
      if (!i) {
        g.shadowColor = ink;
        g.shadowBlur = s * 0.4 * k;
      }
      pick(draws)(g, s * 0.84);
      g.restore();
    }
  });

/** A small display with one sign on it, w x h. inks: top, middle, foot, edge, sign. */
const paintCell = (w, h, k, [top, mid, low, edge, ink], draw) =>
  pic(w, h, w / 2, h / 2, k, (g) => {
    const m = w * 0.025,
      r = w * 0.09;
    box(g, -w / 2 + m, -h / 2 + m, w - m * 2, h - m * 2, r);
    g.fillStyle = lin(g, 0, -h / 2, 0, h / 2, [
      [0, top],
      [0.45, mid],
      [1, low],
    ]);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "rgba(0,12,8,.08)";
    for (let y = -h / 2; y < h / 2; y += h * 0.075)
      g.fillRect(-w / 2, y, w, h * 0.028);
    g.restore();
    g.lineWidth = w * 0.03;
    g.strokeStyle = lin(g, -w / 2, -h / 2, w / 2, h / 2, [
      [0, edge],
      [0.5, "rgba(255,255,255,.06)"],
      [1, "rgba(0,10,6,.3)"],
    ]);
    box(
      g,
      -w / 2 + m * 1.6,
      -h / 2 + m * 1.6,
      w - m * 3.2,
      h - m * 3.2,
      r * 0.9,
    );
    g.stroke();
    if (!draw) return;
    g.fillStyle = g.strokeStyle = ink;
    g.shadowColor = ink;
    g.shadowBlur = h * 0.1 * k;
    draw(g, h * 0.66);
  });
const GLASS = ["#1c4538", "#12302a", "#0a1d18", "rgba(170,226,192,.6)", GLOW];

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  if (!rv) return void travel(o);
  const loose = looseDigits(o),
    f = field(card, number, { pad: 1.9 }),
    { g, em, k } = f,
    wide = rv.pitch / o.ky,
    high = rv.high / o.ky,
    near = loose.to.length > 1 ? (loose.to[1] - loose.to[0]) / wide : 0.86;
  travel({ ...o, kx: o.ky }, { peak: 1.12, up: 0.06 });
  rv.gone = true;
  // A column of the display: its dark glass, lit along the edges.
  const strip = pic(
    wide * 1.1,
    high * 1.1,
    wide * 0.55,
    high * 0.55,
    k,
    (q) => {
      box(q, -wide / 2, -high / 2, wide, high, em * 0.06);
      q.fillStyle = rad(q, 0, 0, 0, 0, 0, high * 0.7, [
        [0, "#17392f"],
        [0.6, "#0f2b23"],
        [1, "#081a15"],
      ]);
      q.fill();
      q.save();
      q.clip();
      q.fillStyle = "rgba(3,16,12,.2)";
      for (let y = -high / 2; y < high / 2; y += em * 0.026)
        q.fillRect(-wide, y, wide * 2, em * 0.01);
      q.restore();
      q.lineWidth = em * 0.014;
      q.strokeStyle = lin(q, 0, -high / 2, 0, high / 2, [
        [0, "rgba(196,238,208,.75)"],
        [0.5, "rgba(196,238,208,.25)"],
        [1, "rgba(196,238,208,.6)"],
      ]);
      q.stroke();
    },
  );
  const s = em * 0.15,
    trails = Array.from({ length: 5 }, () =>
      paintTrail(s, 7, k, "#f2fff2", GLOW, marks()),
    );
  // Signs that run off: up and down out of the columns, and to both sides.
  const runs = [
    ...loose.from.flatMap((_, i) =>
      [-1, 1].flatMap((way) =>
        [-0.24, 0, 0.24].map((x) => ({
          i,
          way,
          x: x * em,
          v: rnd(1.6, 2.6) * em,
          at: rnd(20, 220),
          pic: pick(trails),
        })),
      ),
    ),
  ];
  const aside = Array.from({ length: 14 }, (_, i) => ({
    way: i % 2 ? 1 : -1,
    x: rnd(0.2, 1.1) * em,
    y: rnd(-0.6, 0.9) * em,
    v: rnd(1.4, 3) * em,
    fall: rnd(0.3, 1.1) * em,
    pic: pick(trails),
  }));
  const half = (Math.abs(loose.from[0]) || 0) + wide / 2;
  // The columns stay behind the number until the colour step has covered them.
  frames(f.cv, ms + 1500, (t) => {
    if (f.cv.done) return;
    f.wipe();
    const v = t / 1000,
      q = smooth(span(t, 180, ms * 0.72)),
      lit = smooth(span(t, 0, 140));
    for (const p of aside)
      putAt(
        g,
        p.pic,
        p.way * (half * 0.7 + p.x * 0.4 + p.v * v),
        p.y + p.fall * v,
        {
          o: lit * 0.75 * (1 - smooth(span(t, ms * 0.3, ms * 0.72))),
        },
      );
    const xs = loose.from.map((x, i) => {
      const u = smooth(span(t - i * 40, 160, ms * 0.74));
      return lerp(x, loose.to[i], u);
    });
    for (const p of runs) {
      const go = Math.max(0, v - p.at / 1000),
        o = Math.min(1, go * 9) * (1 - smooth(span(t, ms * 0.35, ms * 0.78)));
      if (o <= 0) continue;
      g.save();
      g.translate(xs[p.i] + p.x, p.way * (high * 0.42 + p.v * go));
      g.scale(1, p.way);
      putAt(g, p.pic, 0, 0, { o });
      g.restore();
    }
    xs.forEach((x, i) => {
      // One after the other they come up out of the display.
      const hop = Math.sin(Math.PI * span(t - i * 70, 0, 420)) * em * 0.09,
        flat = lerp(1, near * 0.985, q);
      putAt(g, strip, x, -hop, { sx: flat, o: lit });
      if (t < ms) loose.place(i, x, -hop);
    });
  }).then(() => f.cv.remove());
  f.cv.columns = true;
  frames(f.cv, ms - 10, () => {}).then(() => loose.end());
}
/** The machine loses its power: it flickers and goes back into the dark. */
const exit = (scene, ms) => {
  scene.animate(
    [
      { transform: "none", easing: "ease-in-out" },
      { transform: "translateY(5%) scale(.86)" },
    ],
    { duration: ms * 0.84, fill: "forwards" },
  );
  return scene.animate(
    [
      [1, 0],
      [1, 0.16],
      [0.55, 0.2],
      [0.95, 0.26],
      [0.95, 0.4],
      [0.4, 0.45],
      [0.75, 0.52],
      [0, 1],
    ].map(([opacity, offset]) => ({ opacity, offset })),
    { duration: ms * 0.84, fill: "forwards" },
  );
};

async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const under = [...card.querySelectorAll(".cx")].find((e) => e.columns),
    f = field(card, number, { pad: { l: 2.6, r: 2.6, t: 0.7, b: 0.7 } }),
    { g, w, h, em, corner, k } = f,
    ROWS = 5,
    HALF = Math.max(2, Math.round(w / (h / ROWS) / 2)),
    cw = w / HALF / 2,
    ch = h / ROWS,
    draws = marks(),
    lit = [
      tone(band, 0.16),
      band,
      tone(band, -0.1),
      tone(band, 0.65),
      tone(band, 0.6),
    ];
  const dark = draws.map((d) => paintCell(cw, ch, k, GLASS, d)),
    warm = draws.map((d) => paintCell(cw, ch, k, lit, d)),
    streak = pic(em * 1.6, ch, em * 1.6, ch / 2, 1, (q) => {
      q.fillStyle = lin(q, -em * 1.6, 0, 0, 0, [
        [0, tone(band, 0.55, 0)],
        [1, tone(band, 0.55, 0.5)],
      ]);
      q.fillRect(-em * 1.6, -ch * 0.4, em * 1.6, ch * 0.8);
    }),
    flash = pic(cw * 2, ch * 2, cw, ch, 1, (q) => {
      q.fillStyle = rad(q, 0, 0, cw * 0.2, 0, 0, cw, [
        [0, tone(band, 0.85, 0.95)],
        [0.5, tone(band, 0.6, 0.5)],
        [1, tone(band, 0.5, 0)],
      ]);
      q.fillRect(-cw, -ch, cw * 2, ch * 2);
    });
  // Each half fills from the middle outwards; the rows run a little out of step.
  const FLY = 270,
    STEP = 420 / Math.max(1, HALF - 1);
  const cells = [];
  for (let j = 0; j < ROWS; j++) {
    const late = [30, 90, 0, 70, 120][j % 5];
    for (const way of [-1, 1])
      for (let i = 0; i < HALF; i++)
        cells.push({
          way,
          x: way * (i + 0.5) * cw,
          y: (j + 0.5) * ch - h / 2,
          lock: FLY + late + (way > 0 ? 35 : 0) + i * STEP,
          sign: Math.floor(rnd(0, draws.length)),
          tick: rnd(0, 60),
        });
  }
  const SHUT = Math.max(...cells.map((c) => c.lock)),
    WIPE = 230,
    DONE = SHUT + 40 + WIPE;
  const line = pic(w, em * 0.5, w / 2, em * 0.44, 1, (q) => {
    q.fillStyle = lin(q, 0, -em * 0.44, 0, 0, [
      [0, "rgba(255,248,224,0)"],
      [1, "rgba(255,248,224,.4)"],
    ]);
    q.fillRect(-w / 2, -em * 0.44, w, em * 0.44);
    q.fillStyle = "rgba(255,252,238,.95)";
    q.fillRect(-w / 2, -em * 0.012, w, em * 0.024);
  });
  const plain = lin(g, 0, -h / 2, 0, h / 2, [
    [0, tone(band, 0.05)],
    [0.5, band],
    [1, tone(band, -0.04)],
  ]);
  const shown = new Promise((r) => setTimeout(r, DONE - 60)).then(() =>
    settle(layer, 170),
  );
  await Promise.race([
    frames(f.cv, DONE + 600, (t) => {
      f.wipe();
      if (under && !under.done && t > SHUT) {
        under.done = true;
        under.remove();
      }
      const far = w / 2 + 2.6 * em;
      for (const c of cells) {
        const s = t - c.lock;
        if (s > -FLY && s < 0) {
          const u = 1 + s / FLY,
            x = lerp(c.way * far, c.x, easeOut(u));
          g.save();
          g.translate(x, c.y);
          g.scale(-c.way, 1);
          putAt(g, streak, -cw * 0.3, 0, { sx: 1.25 - u, o: 1 - u * 0.5 });
          g.restore();
          // The code runs through its signs until it fits.
          const n = Math.floor((t + c.tick) / 55) + c.sign;
          putAt(g, dark[n % dark.length], x, c.y);
        }
      }
      g.save();
      cardPath(g, w, h, corner);
      g.clip();
      for (const c of cells) {
        const s = t - c.lock;
        if (s < 0) continue;
        const u = span(s, 0, 110);
        putAt(g, dark[c.sign], c.x, c.y, { o: s < 110 ? 1 : 0 });
        putAt(g, warm[c.sign], c.x, c.y, {
          o: u,
          sx: lerp(0.86, 1, easeBack(u)),
        });
      }
      const ly = lerp(-h / 2, h / 2 + em * 0.5, span(t, SHUT + 40, DONE));
      if (t > SHUT + 40) {
        // Seams and signs are gone where the light has passed.
        g.fillStyle = plain;
        g.fillRect(-w / 2, -h / 2, w, ly + h / 2);
        putAt(g, line, 0, ly);
      }
      g.restore();
      for (const c of cells) {
        const s = t - c.lock;
        if (s >= 0 && s < 200)
          putAt(g, flash, c.x, c.y, { o: (1 - s / 200) * 0.75 });
      }
    }),
    shown,
  ]);
  await shown;
  f.cv.remove();
  under?.remove();
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.03)", offset: 0.4 },
      { transform: "scale(1)" },
    ],
    { duration: 230, easing: "ease-in-out" },
  );
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    s0 = H * 0.054,
    draws = [SIGNS.flake, SIGNS.star, SIGNS.fir],
    paints = [
      ["#fffbe8", "#e0bf78"],
      ["#fffbe8", "#d9cfae"],
      ["#f0fff6", GLOW],
      ...bands.map((b) => [tone(b, 0.85), tone(b, 0.2)]),
    ];
  const trails = paints.flatMap(([head, ink]) =>
    [0, 1].map(() => paintTrail(s0, 9, k, head, ink, draws)),
  );
  const n = Math.round(W / (s0 * 1.05)),
    drops = Array.from({ length: n }, (_, i) => {
      const z = rnd(0.55, 1.15);
      return {
        x: ((i + 0.5) / n) * W,
        z,
        v: H * rnd(0.65, 1.15) * z,
        y: rnd(-0.75, 0.35) * H,
        pic: trails[Math.floor(rnd(0, trails.length))],
      };
    }).sort((a, b) => a.z - b.z);
  // A grid of cells round the cards, run through by rings of light.
  const cw = H * 0.078,
    kinds = [
      ["#f0dba2", "#d9bd7c", "#a98a4c", "rgba(255,252,232,.9)", "#3b2a0e"],
      ["#fff6dd", "#f1e4c0", "#d2c297", "rgba(255,255,255,.95)", "#1d4a3a"],
      GLASS,
      ...bands.map((b) => [
        tone(b, 0.18),
        b,
        tone(b, -0.12),
        tone(b, 0.7),
        tone(b, 0.88),
      ]),
    ],
    faces = kinds.map((q) => draws.map((d) => paintCell(cw, cw, k, q, d)));
  const nx = Math.ceil(W / cw / 2),
    ny = Math.ceil(H / cw / 2) + 1,
    mid = cards[0],
    cells = [];
  for (let i = -nx - 2; i <= nx + 2; i++)
    for (let j = -ny - 2; j <= ny + 2; j++) {
      const x = W / 2 + i * cw,
        y = mid.y + j * cw;
      if (x < -cw || x > W + cw || y < -cw || y > H + cw) continue;
      const away = Math.min(
        ...cards.map((c) =>
          Math.max(Math.abs(x - c.x) - c.w / 2, Math.abs(y - c.y) - c.h / 2),
        ),
      );
      if (away < cw * 0.3) continue;
      cells.push({
        x,
        y,
        ring: away / cw,
        sign: Math.floor(rnd(0, draws.length)),
        skip: Math.random() < 0.42,
        late: rnd(-45, 45),
      });
    }
  // The rings: when each leaves the card, and what its cells are.
  const pulses = [
    { at: 60, face: 3 },
    { at: 520, face: 0 },
    { at: 980, face: 2 + bands.length },
  ];
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const wet = smooth(span(t, 0, 220)) * out;
    for (const p of drops) {
      p.y += p.v * sec * (1 + 0.8 * (1 - easeOut(span(t, 0, 700))));
      if (p.y - p.pic.h * p.z > H) {
        p.y = -rnd(0, 0.3) * H;
        p.pic = pick(trails);
      }
      putAt(g, p.pic, p.x, p.y, {
        sx: p.z,
        o: wet * (0.5 + 0.6 * (p.z - 0.5)),
      });
    }
    for (const c of cells) {
      if (c.skip) continue;
      for (const [i, p] of pulses.entries()) {
        const s = t - p.at - c.ring * 88 - c.late;
        if (s < 0 || s > 330) continue;
        const up = s < 130 ? easeBack(s / 130) : 1,
          go = smooth(span(s, 120, 330));
        putAt(g, faces[p.face][(c.sign + i * 3) % draws.length], c.x, c.y, {
          sx: up * (1 - go * 0.5) * (1 - 0.03 * c.ring),
          o: (1 - go) * out * (1 - 0.045 * c.ring),
        });
      }
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
