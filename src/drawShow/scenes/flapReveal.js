// After the split-flap board: the leaves with the digits unhook and come along, close up into
// one row. For the colour small flaps clatter open round the number from left to right and
// turn over to the band colour, till the card is one board. The celebration is a wall of
// flaps running outwards round the stage, turning up Christmas pictures and flying off.
import { clamp, pick, rnd, snowflake, TAU } from "../paintKit.js";
import { drawFlap, leafPic } from "./flap.js";
import {
  box,
  disc,
  easeBack,
  lerp,
  pic,
  poly,
  putAt,
  smooth,
  span,
} from "./kit.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  looseDigits,
  party,
  settle,
  tone,
  travel,
} from "./revealKit.js";

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  if (!rv) return void travel(o);
  const loose = looseDigits(o),
    back = field(card, number, { pad: 0.9 }),
    front = field(card, number, { pad: 0.9, front: true }),
    { em } = back,
    k = 1 / o.ky,
    tw = rv.blank.w * k,
    // Side by side the leaves are as wide as the digits' own places.
    near =
      loose.to.length > 1 ? ((loose.to[1] - loose.to[0]) / tw) * 0.985 : 0.8,
    shade = pic(tw * 1.6, em * 2, tw * 0.8, em, 0.4, (g) => {
      g.shadowColor = "rgba(2,14,10,.75)";
      g.shadowBlur = em * 0.05;
      g.shadowOffsetX = em * 4 * 0.4;
      box(g, -tw * 0.46 - em * 4, -em * 0.58, tw * 0.92, em * 1.16, em * 0.06);
      g.fill();
    });
  travel({ ...o, kx: o.ky }, { peak: 1.13, up: 0.1 });
  rv.gone = true;
  // It stays under the number until the colour step has covered it.
  frames(back.cv, ms + 1500, (t) => {
    if (back.cv.done) return;
    back.wipe();
    front.wipe();
    const tiles = loose.from.map((x0, i) => {
      const s = t - i * 65,
        q = smooth(span(s, 150, ms * 0.74)),
        // Lifted off its two hooks, first one side, then the other.
        off = span(s, 0, 420),
        up = Math.sin(Math.PI * off) * em * 0.17,
        a =
          Math.sin(TAU * span(s, 0, ms * 0.8) * 1.5) *
          0.11 *
          (1 - span(s, 0, ms * 0.8)) *
          (i % 2 ? -1 : 1);
      return {
        x: lerp(x0, loose.to[i], q),
        y: -up,
        a,
        sx: lerp(1, near, q),
        high: up / em,
      };
    });
    for (const p of tiles)
      putAt(back.g, shade, p.x + em * 0.02, p.y + em * (0.07 + p.high), {
        a: p.a,
        sx: p.sx,
        o: span(t, 0, 120) * 0.8,
      });
    tiles.forEach((p, i) => {
      putAt(back.g, rv.blank, p.x, p.y, { a: p.a, sx: p.sx * k, sy: k });
      putAt(front.g, rv.hinge, p.x, p.y, { a: p.a, sx: p.sx * k, sy: k });
      if (t < ms) loose.place(i, p.x, p.y, p.a);
    });
  }).then(() => [back, front].forEach((f) => f.cv.remove()));
  // The hinges go when the colour comes over them.
  back.cv.hinges = front.cv;
  frames(back.cv, ms - 10, () => {}).then(() => loose.end());
}
/** The board, rid of its number, is hauled up on its rods. */
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", easing: "ease-out" },
      { transform: "translateY(2.5%)", offset: 0.22, easing: "ease-in" },
      { transform: "translateY(-112%)" },
    ],
    { duration: ms * 0.84, fill: "forwards" },
  );

/* ---------- pictures on the flaps ---------- */

/** Small Christmas signs about 0, 0, s high; a is the paint, b its shade. */
const SIGNS = [
  // A fir tree.
  (g, s, a, b) => {
    g.fillStyle = b;
    g.fillRect(-s * 0.05, s * 0.3, s * 0.1, s * 0.15);
    for (let i = 0; i < 3; i++) {
      const y = s * (-0.46 + i * 0.22),
        w = s * (0.18 + i * 0.075);
      for (const [c, m] of [
        [a, -1],
        [b, 1],
      ]) {
        g.fillStyle = c;
        poly(g, [
          [0, y],
          [m * w, y + s * 0.34],
          [0, y + s * 0.34],
        ]);
        g.fill();
      }
    }
  },
  // A star, every ray with a light and a dark side.
  (g, s, a, b) => {
    for (let i = 0; i < 10; i++) {
      const at = (j) => {
        const v = (j / 10) * TAU,
          r = s * (j % 2 ? 0.2 : 0.47);
        return [Math.sin(v) * r, -Math.cos(v) * r];
      };
      g.fillStyle = i % 2 ? a : b;
      poly(g, [[0, 0], at(i), at(i + 1)]);
      g.fill();
    }
  },
  // A bell.
  (g, s, a, b) => {
    g.fillStyle = b;
    disc(g, 0, s * 0.36, s * 0.08);
    g.fill();
    disc(g, 0, -s * 0.41, s * 0.05);
    g.fill();
    for (const [c, m] of [
      [a, -1],
      [b, 1],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, -s * 0.4);
      g.bezierCurveTo(
        m * s * 0.3,
        -s * 0.4,
        m * s * 0.18,
        s * 0.1,
        m * s * 0.4,
        s * 0.3,
      );
      g.lineTo(0, s * 0.3);
      g.fill();
    }
  },
  // A snowflake.
  (g, s, a) => {
    g.strokeStyle = a;
    g.lineCap = "round";
    snowflake(g, 0, 0, s * 0.46);
  },
  // A present.
  (g, s, a, b) => {
    g.fillStyle = a;
    box(g, -s * 0.32, -s * 0.08, s * 0.64, s * 0.48, s * 0.03);
    g.fill();
    g.fillStyle = b;
    box(g, -s * 0.37, -s * 0.2, s * 0.74, s * 0.14, s * 0.03);
    g.fill();
    g.fillRect(-s * 0.055, -s * 0.08, s * 0.11, s * 0.48);
    g.strokeStyle = a;
    g.lineWidth = s * 0.055;
    for (const m of [-1, 1]) {
      disc(g, m * s * 0.13, -s * 0.3, s * 0.13, s * 0.07, m * 0.5);
      g.stroke();
    }
  },
];
const bandTin = (band, q = 0) => ({
  up: [tone(band, 0.2 + q), tone(band, 0.06 + q), tone(band, q)],
  low: [tone(band, 0.04 + q), tone(band, q), tone(band, q - 0.12)],
});

async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const under = [...card.querySelectorAll(".cx")].find((e) => e.hinges),
    f = field(card, number, { pad: 0.5 }),
    { g, w, h, corner, k } = f,
    ROWS = 5,
    COLS = Math.max(6, Math.round(w / ((h / ROWS) * 0.8))),
    cw = w / COLS,
    ch = h / ROWS;
  const cream = "#f5ecd2",
    old = "#cdb98a",
    leaf = (paint, tin) => leafPic(cw * 0.985, ch * 0.985, k, paint, tin),
    plain = leaf(() => {}),
    signs = SIGNS.map((draw) => leaf((q) => draw(q, ch * 0.66, cream, old))),
    lit = SIGNS.map((draw) =>
      leaf(
        (q) => draw(q, ch * 0.66, tone(band, 0.75), tone(band, 0.45)),
        bandTin(band, -0.22),
      ),
    ),
    // Not one like the other, as enamel is.
    last = [-0.03, 0, 0, 0.04].map((q) => leaf(() => {}, bandTin(band, q)));
  const RUN = 500,
    TURN = 118;
  const cells = [];
  for (let i = 0; i < COLS; i++)
    for (let j = 0; j < ROWS; j++)
      cells.push({
        x: (i + 0.5) * cw - w / 2,
        y: (j + 0.5) * ch - h / 2,
        from: 20 + (i / (COLS - 1)) * RUN + rnd(0, 80),
        leaves: [plain, pick(signs), pick(lit), pick(last)],
      });
  const DONE = 20 + RUN + 80 + 80 + TURN * 3;
  const shown = new Promise((r) => setTimeout(r, DONE - 20)).then(() =>
    settle(layer, 190),
  );
  await Promise.race([
    frames(f.cv, DONE + 600, (t) => {
      f.wipe();
      const x1 = lerp(-w / 2, w / 2, span(t, 20, 60 + RUN));
      if (under?.hinges && x1 > 0) {
        under.hinges.remove();
        under.hinges = null;
      }
      if (under && !under.done && t > RUN + 300) {
        under.done = true;
        under.remove();
      }
      for (const near of [false, true]) {
        g.save();
        // At rest the flaps keep to the card's outline; one in the air may reach over it.
        if (!near) {
          cardPath(g, w, h, corner);
          g.clip();
        }
        for (const c of cells) {
          const s = t - c.from;
          if (s < 0) continue;
          const n = Math.floor((s - 80) / TURN),
            p = clamp((s - 80 - n * TURN) / (TURN * 0.92), 0, 1),
            air = n >= 0 && n < 3 && p < 1;
          if (near !== air) continue;
          if (n < 0) {
            // It folds open from its hinge.
            putAt(g, plain, c.x, c.y, { sx: 1, sy: easeBack(s / 80) });
            continue;
          }
          if (!air) {
            putAt(g, c.leaves[Math.min(n + 1, 3)], c.x, c.y);
            continue;
          }
          drawFlap(
            g,
            c.x,
            c.y,
            c.leaves[n],
            c.leaves[n + 1],
            Math.PI * p ** 1.4,
            3,
          );
        }
        g.restore();
      }
    }),
    shown,
  ]);
  await shown;
  f.cv.remove();
  under?.remove();
  card.animate(
    [
      { transform: "translateY(0)" },
      { transform: "translateY(1.6%)", offset: 0.35 },
      { transform: "translateY(0)" },
    ],
    { duration: 220, easing: "ease-in-out" },
  );
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    ch = H * 0.118,
    cw = ch * 0.82,
    gap = H * 0.012;
  const leaf = (draw, a, b, tin) =>
    leafPic(cw, ch, k, (q) => draw(q, ch * 0.62, a, b), tin);
  const tins = [
    ["#f5ecd2", "#cdb98a"],
    ["#ecd39a", "#b08c49"],
    [
      "#f5ecd2",
      "#cdb98a",
      {
        up: ["#5b7f91", "#4b6c7e", "#3f5d6e"],
        low: ["#45667a", "#3b586a", "#314a59"],
      },
    ],
    [
      "#2b5a48",
      "#16382c",
      {
        up: ["#fbf3dc", "#f1e6c8", "#e6d8b4"],
        low: ["#efe3c2", "#e2d4ae", "#cfbf96"],
      },
    ],
    ...bands.map((b) => [tone(b, 0.85), tone(b, 0.55), bandTin(b)]),
  ];
  const pics = tins.flatMap(([a, b, tin]) =>
    SIGNS.map((draw) => leaf(draw, a, b, tin)),
  );
  // Places in rows over the whole stage, run through from the cards outwards.
  const nx = Math.ceil(W / (cw + gap) / 2),
    ny = Math.ceil(H / (ch + gap) / 2),
    cells = [];
  for (let i = -nx; i <= nx; i++)
    for (let j = -ny; j <= ny; j++) {
      const x = W / 2 + i * (cw + gap),
        y = H / 2 + (j + 0.5) * (ch + gap),
        away = Math.min(
          ...cards.map((c) =>
            Math.hypot(
              Math.max(0, Math.abs(x - c.x) - c.w / 2),
              Math.max(0, Math.abs(y - c.y) - c.h / 2),
            ),
          ),
        );
      if (away < ch * 0.2 || Math.random() < 0.34) continue;
      const from = 30 + (away / H) * 1500 + rnd(0, 170),
        n = 2 + Math.floor(rnd(0, 2)),
        fly = Math.random() < 0.4;
      cells.push({
        x,
        y,
        from,
        n,
        turn: rnd(135, 165),
        leaves: Array.from({ length: n + 1 }, () => pick(pics)),
        fly,
        vx: (x - W / 2) * rnd(0.5, 1.1),
        vy: -H * rnd(0.35, 0.75),
        va: rnd(-5, 5),
        sp: rnd(7, 12),
      });
    }
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const near of [false, true])
      for (const c of cells) {
        const s = t - c.from;
        if (s < 0) continue;
        const open = s < 130 ? easeBack(s / 130) : 1,
          p = (s - 130) / c.turn,
          n = Math.floor(p),
          // What is left of its time once it has turned up its last picture.
          rest = s - 130 - c.n * c.turn - 170,
          air = (p > 0 && n < c.n) || (c.fly && rest > 0);
        if (near !== air) continue;
        if (n < 0 || open < 1) {
          putAt(g, c.leaves[0], c.x, c.y, { sx: 1, sy: open });
          continue;
        }
        if (n < c.n) {
          const u = clamp((p - n) / 0.8, 0, 1);
          drawFlap(
            g,
            c.x,
            c.y,
            c.leaves[n],
            c.leaves[n + 1],
            Math.PI * u ** 1.4,
            3,
          );
          continue;
        }
        const top = c.leaves[c.n];
        if (rest <= 0) {
          putAt(g, top, c.x, c.y, { o: out });
        } else if (c.fly) {
          // Shaken off its hinge: away it goes, turning over.
          const v = rest / 1000,
            roll = Math.cos(v * c.sp);
          putAt(
            g,
            roll > 0 ? top : c.leaves[c.n - 1],
            c.x + c.vx * v,
            c.y + c.vy * v + H * 0.95 * v * v,
            {
              a: c.va * v,
              sx: 1 + v * 0.3,
              sy: (0.12 + 0.88 * Math.abs(roll)) * (1 + v * 0.3),
              o: out * (1 - span(rest, 500, 800)),
            },
          );
        } else {
          const q = rest / 150;
          if (q < 1) putAt(g, top, c.x, c.y, { sx: 1, sy: 1 - q * q, o: out });
        }
      }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
