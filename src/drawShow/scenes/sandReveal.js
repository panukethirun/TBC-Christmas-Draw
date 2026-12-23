// After the sand: the sheet tips, the number slides off it and comes to the centre with grains
// running from it. For the colour, sand in the band colour runs from a brass funnel and piles
// up round the number in layers, until a wooden rule strikes it off level: the card. In the
// celebration sand spouts from low dunes and draws stars in the air, which whirl away.
import { clamp, easeInOut, easeOut, pick, put, rnd, TAU } from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  lerp,
  lin,
  pic,
  putAt,
  rad,
  smooth,
  span,
  wood,
} from "./kit.js";
import {
  behindCards,
  cardPath,
  field,
  frames,
  party,
  settle,
  tone,
} from "./revealKit.js";
import { GRAINS, grainTile } from "./sand.js";

const rgbOf = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// A tile of sand in a colour, made once.
const tiles = new Map();
const sandTile = (c) => {
  if (!tiles.has(c)) tiles.set(c, grainTile(rgbOf(c)));
  return tiles.get(c);
};
/** The colours of single grains of sand in a colour. */
const grainsOf = (c) => [
  tone(c, 0.3),
  tone(c, 0),
  tone(c, -0.22),
  tone(c, 0.55),
];

/** Grains on their way: add() one, step() moves and draws them all. */
function grains(g, unit) {
  let all = [];
  return {
    add(x, y, vx, vy, life, c, s = rnd(0.0035, 0.007) * unit) {
      all.push({ x, y, vx, vy, life, c, s, age: 0 });
    },
    step(sec, fall = 2.4, drag = 1.2, o = 1) {
      all = all.filter((p) => (p.age += sec) < p.life);
      const e = Math.exp(-drag * sec);
      for (const p of all) {
        p.vx *= e;
        p.vy = p.vy * e + unit * fall * sec;
        p.x += p.vx * sec;
        p.y += p.vy * sec;
        g.globalAlpha = Math.min(1, (1 - p.age / p.life) * 2.5) * o;
        g.fillStyle = p.c;
        g.fillRect(p.x, p.y, p.s, p.s);
      }
      g.globalAlpha = 1;
    },
  };
}

/* ---------- off the sheet ---------- */

function carry(o) {
  const { card, number, finals, x, y, kx, ky, ms } = o,
    rv = finals[0]?.rv,
    em = parseFloat(getComputedStyle(number).fontSize),
    at = (dx, dy, a, s, t) =>
      `translate(${dx}px,${dy}px) rotate(${a}deg) scale(${s},${t})`;
  // It slips down the sheet as that tips, then comes free.
  card.animate(
    [
      { transform: at(x, y, 0, kx, ky), easing: "cubic-bezier(.5,0,.7,.6)" },
      {
        transform: at(x * 0.9, y + em * 0.13, 1.4, kx * 0.985, ky * 0.96),
        offset: 0.24,
        easing: "cubic-bezier(.35,.1,.25,1)",
      },
      {
        transform: at(0, -em * 0.09, -0.8, 1.12, 1.12),
        offset: 0.7,
        easing: "ease-in-out",
      },
      { transform: "none" },
    ],
    { duration: ms, fill: "backwards" },
  );
  if (!rv) return;
  const top = field(card, number, { pad: 0.14, front: true }),
    f = field(card, number, { pad: { l: 0.5, r: 0.5, t: 0.3, b: 2 } }),
    { g, w } = f,
    loose = grains(g, em * 3.2);
  top.cv.sand = true;
  putAt(top.g, rv.take(), 0, 0, { sx: 1 / kx, sy: 1 / ky });
  let due = 0;
  frames(f.cv, ms + 420, (t, dt, sec) => {
    f.wipe();
    // Grains run off the figures, most as they leave the sheet.
    const rate =
      t < 60 || t > ms ? 0 : 0.55 * Math.exp(-(((t - 330) / 260) ** 2)) + 0.05;
    for (due += dt * rate * 1.7; due > 1; due--)
      loose.add(
        rnd(-0.46, 0.46) * (w - em * 0.72),
        rnd(-0.1, 0.36) * em,
        rnd(-0.12, 0.12) * em,
        rnd(0, 0.5) * em,
        rnd(0.35, 0.75),
        pick(GRAINS),
      );
    loose.step(sec);
  }).then(() => f.cv.remove());
}
// The sheet tips towards us and drops away, once its sand has slid off.
const exit = (scene, ms) => {
  scene.style.transformOrigin = "50% 78%";
  scene.animate(
    [
      {
        transform: "perspective(1500px) rotateX(0deg)",
        opacity: 1,
        easing: "cubic-bezier(.4,0,.7,.7)",
      },
      {
        transform: "perspective(1500px) translateY(5%) rotateX(-38deg)",
        opacity: 1,
        offset: 0.4,
        easing: "cubic-bezier(.4,.2,.8,.7)",
      },
      {
        transform: "perspective(1500px) translateY(62%) rotateX(-74deg)",
        opacity: 0,
      },
    ],
    { duration: ms * 0.86, fill: "forwards" },
  );
};

/* ---------- the card is poured ---------- */

/** A brass funnel, its spout ending at 0. */
const paintFunnel = (s, colors, k) =>
  pic(s * 1.3, s * 1.2, s * 0.65, s * 1.1, k, (g) => {
    const cone = () => {
      g.beginPath();
      g.moveTo(-s * 0.05, 0);
      g.lineTo(-s * 0.07, -s * 0.34);
      g.quadraticCurveTo(-s * 0.1, -s * 0.44, -s * 0.5, -s * 0.84);
      g.lineTo(s * 0.5, -s * 0.84);
      g.quadraticCurveTo(s * 0.1, -s * 0.44, s * 0.07, -s * 0.34);
      g.lineTo(s * 0.05, 0);
      g.closePath();
    };
    cone();
    g.save();
    g.clip();
    g.fillStyle = lin(g, -s * 0.5, 0, s * 0.5, 0, BRASS);
    g.fillRect(-s, -s, s * 2, s);
    // The spout is narrow and has reflections of its own.
    g.fillStyle = lin(g, -s * 0.07, 0, s * 0.07, 0, BRASS);
    g.fillRect(-s * 0.08, -s * 0.38, s * 0.16, s * 0.4);
    g.fillStyle = lin(g, 0, -s * 0.46, 0, -s * 0.3, [
      [0, "rgba(40,24,6,0)"],
      [0.5, "rgba(40,24,6,.5)"],
      [1, "rgba(40,24,6,0)"],
    ]);
    g.fillRect(-s, -s * 0.46, s * 2, s * 0.16);
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = i % 2 ? "rgba(255,246,214,.22)" : "rgba(60,38,8,.2)";
      g.lineWidth = s * 0.008;
      g.beginPath();
      g.ellipse(0, -s * (0.5 + i * 0.038), s * 0.5, s * 0.08, 0, 0, Math.PI);
      g.stroke();
    }
    g.restore();
    // The mouth, heaped with sand.
    disc(g, 0, -s * 0.84, s * 0.5, s * 0.11);
    g.fillStyle = "#4a3413";
    g.fill();
    g.save();
    g.beginPath();
    g.ellipse(0, -s * 0.84, s * 0.465, s * 0.09, 0, 0, Math.PI);
    g.quadraticCurveTo(-s * 0.18, -s * 1.06, s * 0.02, -s * 1.05);
    g.quadraticCurveTo(s * 0.22, -s * 1.03, s * 0.465, -s * 0.84);
    g.clip();
    g.fillStyle = colors[1];
    g.fillRect(-s, -s * 1.2, s * 2, s);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = colors[i % 4];
      g.fillRect(
        rnd(-0.5, 0.5) * s,
        -s * rnd(0.74, 1.08),
        s * 0.009,
        s * 0.009,
      );
    }
    g.fillStyle = lin(g, -s * 0.4, 0, s * 0.45, 0, [
      [0, "rgba(255,246,220,.3)"],
      [0.5, "rgba(255,246,220,0)"],
      [1, "rgba(50,26,4,.45)"],
    ]);
    g.fillRect(-s, -s * 1.2, s * 2, s);
    g.restore();
    g.strokeStyle = lin(g, -s * 0.5, 0, s * 0.5, 0, BRASS);
    g.lineWidth = s * 0.035;
    g.beginPath();
    g.ellipse(0, -s * 0.84, s * 0.5, s * 0.11, 0, -0.1, Math.PI + 0.1);
    g.stroke();
  });
/** The rule that strikes the sand off: its working edge is the line y = 0, its front x = 0. */
const paintRule = (s, k) =>
  pic(s * 1.3, s * 0.9, s * 1.1, s * 0.8, k, (g) => {
    g.save();
    box(g, -s * 0.66, -s * 0.66, s * 0.3, s * 0.46, s * 0.13);
    wood(g, -s * 0.66, -s * 0.66, s * 0.3, s * 0.46);
    g.restore();
    g.save();
    box(g, -s, -s * 0.27, s, s * 0.27, [
      s * 0.09,
      s * 0.05,
      s * 0.015,
      s * 0.03,
    ]);
    wood(g, -s, -s * 0.27, s, s * 0.27);
    g.fillStyle = lin(g, 0, -s * 0.27, 0, 0, [
      [0, "rgba(255,236,200,.55)"],
      [0.2, "rgba(255,236,200,.05)"],
      [0.8, "rgba(14,7,3,0)"],
      [1, "rgba(14,7,3,.5)"],
    ]);
    g.fill();
    g.fillStyle = lin(g, 0, -s * 0.07, 0, 0, BRASS);
    g.fillRect(-s * 0.99, -s * 0.045, s * 0.985, s * 0.045);
    g.restore();
  });

/**
 * Sand let fall between two walls, in N columns: pour(x, much) adds some at x (0 to 1), and
 * whatever is steeper than sand can lie slides down.
 */
function heap(N, steep) {
  const y = new Float32Array(N);
  return {
    y,
    pour(x, much) {
      const at = clamp(x, 0, 1) * (N - 1);
      for (let i = -3; i <= 3; i++) {
        const n = clamp(Math.round(at + i), 0, N - 1);
        y[n] += (much * (4 - Math.abs(i))) / 16;
      }
    },
    slide(times) {
      for (let q = 0; q < times; q++)
        for (let n = 0; n < N - 1; n++) {
          const i = q % 2 ? N - 2 - n : n,
            d = y[i] - y[i + 1],
            over = Math.abs(d) - steep;
          if (over > 0) {
            const m = Math.sign(d) * over * 0.5;
            y[i] -= m;
            y[i + 1] += m;
          }
        }
    },
  };
}

const POUR = [150, 850], // the sand runs
  STRIKE = [830, 1060]; // and is struck off
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 1, r: 1.5, t: 1.75, b: 0.9 } }),
    { g, w, h, em, corner } = f,
    sand = [...card.children].find((e) => e.sand),
    colors = grainsOf(band),
    tile = sandTile(band),
    funnel = paintFunnel(em * 0.62, colors, f.k),
    rule = paintRule(em * 0.62, f.k),
    bits = grains(g, em * 3.2),
    N = 110,
    dx = w / (N - 1),
    pile = heap(N, dx * 0.44),
    // The card's top edge over each column: lower at its round corners.
    brim = Array.from({ length: N }, (_, i) => {
      const d = Math.min(i, N - 1 - i) * dx;
      return d < corner
        ? h - corner + Math.sqrt(corner ** 2 - (corner - d) ** 2)
        : h;
    }),
    STEPS = Math.round((POUR[1] - POUR[0]) / 5),
    much = (h * N * 0.97) / STEPS,
    // Where the funnel is: from the middle to one side and the other.
    way = (t) => {
      const q = span(t, POUR[0], POUR[1]);
      return 0.42 * Math.sin(q * TAU * 2) * Math.min(1, 0.35 + q * 1.6);
    };
  // Every so often the sand comes in another shade, as in a picture in a glass.
  const SHADES = [-0.3, 0, 0.3, -0.16, 0.18, 0],
    layers = [];
  // The figures are left white where the sand has buried them.
  const pale = document.createElement("div"),
    ink = getComputedStyle(layer);
  pale.className = "cx";
  pale.textContent = number.textContent;
  pale.style.cssText = `inset:0;padding:${getComputedStyle(number).padding};border:1px solid transparent;text-align:center;color:${ink.color};text-shadow:${ink.textShadow};z-index:5;font-weight:800;letter-spacing:.015em;font-variant-numeric:tabular-nums;clip-path:inset(100% 0 0 0)`;
  card.append(pale);
  let poured = 0;
  const step = (t, dt, sec) => {
    f.wipe();
    const due = Math.round(span(t, POUR[0] + 60, POUR[1]) * STEPS);
    for (; poured < due; poured++) {
      const at = (poured / STEPS) * (POUR[1] - POUR[0]) + POUR[0];
      pile.pour(0.5 + way(at), much);
      pile.slide(18);
      if (poured % Math.ceil(STEPS / SHADES.length) === 0)
        layers.push(Float32Array.from(pile.y));
    }
    const strike = easeInOut(span(t, STRIKE[0], STRIKE[1])),
      ruleX = lerp(-w / 2 - em * 0.05, w / 2 + em * 0.34, strike),
      done = smooth(span(t, STRIKE[1] - 30, STRIKE[1] + 110));
    // What the rule has passed is level; the ridge it pushes is what was too much.
    const ys = Array.from(pile.y, (y, i) => {
      const x = -w / 2 + i * dx;
      if (strike > 0 && x < ruleX) return brim[i];
      const ridge =
        strike > 0 && strike < 1
          ? em * 0.1 * Math.max(0, 1 - (x - ruleX) / (em * 0.32))
          : 0;
      return Math.max(0, y + (ridge && Math.max(0, brim[i] - y) + ridge));
    });
    const line = (top, from) => {
      g.beginPath();
      top.forEach((y, i) =>
        g.lineTo(-w / 2 + i * dx, h / 2 - Math.min(y, ys[i])),
      );
      if (from)
        for (let i = N - 1; i >= 0; i--)
          g.lineTo(-w / 2 + i * dx, h / 2 - Math.min(from[i], ys[i]));
      else {
        g.lineTo(w / 2, h / 2);
        g.lineTo(-w / 2, h / 2);
      }
      g.closePath();
    };
    if (poured) {
      g.save();
      g.beginPath();
      g.roundRect(-w / 2, -h / 2 - em, w, h + em, [0, 0, corner, corner]);
      g.clip();
      line(ys);
      g.save();
      g.clip();
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = f.sand ??= g.createPattern(tile, "repeat");
      g.fillRect(0, 0, f.cv.width, f.cv.height);
      g.restore();
      layers.forEach((from, i) => {
        const q = SHADES[i];
        if (!q) return;
        line(layers[i + 1] ?? ys, from);
        g.fillStyle = tone(band, q, 0.8);
        g.fill();
      });
      // Lit along the top, a little darker with depth.
      if (strike < 1) {
        g.lineJoin = "round";
        for (const [wide, a] of [
          [0.16, 0.1],
          [0.08, 0.16],
          [0.025, 0.5],
        ]) {
          g.beginPath();
          ys.forEach((y, i) => g.lineTo(-w / 2 + i * dx, h / 2 - y));
          g.strokeStyle = tone(band, 0.7, a * (1 - done));
          g.lineWidth = em * wide;
          g.stroke();
        }
      }
      g.fillStyle = lin(g, 0, -h / 2, 0, h / 2, [
        [0, "rgba(40,20,4,0)"],
        [1, "rgba(40,20,4,.2)"],
      ]);
      g.fillRect(-w / 2, -h, w, h * 2);
      g.restore();
      g.restore();
    }
    if (done > 0) {
      g.globalAlpha = done;
      cardPath(g, w, h, corner);
      g.fillStyle = band;
      g.fill();
      g.globalAlpha = 1;
    }
    // The buried part of the figures follows the top of the sand, and their own sand is only
    // to be seen above it.
    if (poured) {
      const at = Array.from({ length: 31 }, (_, i) => {
          const n = Math.round((i / 30) * (N - 1));
          return [n * dx, h - ys[n]];
        }),
        edge = (pad) =>
          at.map(
            ([x, y]) => `${(x + pad).toFixed(1)}px ${(y + pad).toFixed(1)}px`,
          );
      pale.style.clipPath = `polygon(${edge(0).join()},100% 105%,0% 105%)`;
      if (sand)
        sand.style.clipPath = `polygon(0% 0%,100% 0%,${edge(em * 0.14)
          .reverse()
          .join()})`;
    }

    // The funnel, and the thread of sand under it.
    const inn = easeBack(span(t, 0, POUR[0] + 20)),
      out = span(t, POUR[1], POUR[1] + 230) ** 1.6,
      fx = way(t) * w + out * em * 0.5,
      fy = -h / 2 - em * (0.34 + (1 - inn) * 1.3 + out * 1.5),
      i = clamp(Math.round((fx / w + 0.5) * (N - 1)), 0, N - 1),
      ground = h / 2 - ys[i],
      head = span(t, POUR[0], POUR[0] + 70) ** 1.5,
      tail = span(t, POUR[1] - 40, POUR[1] + 40) ** 1.5;
    if (head > 0 && tail < 1) {
      const y0 = lerp(fy, ground, tail),
        y1 = lerp(fy, ground, head),
        back = (way(t - 40) - way(t)) * w;
      for (const [wide, c] of [
        [0.05, tone(band, -0.2)],
        [0.026, tone(band, 0.2)],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = em * wide;
        g.beginPath();
        g.moveTo(fx, y0);
        g.quadraticCurveTo(fx, lerp(y0, y1, 0.5), fx + back * 0.4, y1);
        g.stroke();
      }
      for (let n = 0; n < 34; n++) {
        const q = Math.random();
        g.fillStyle = colors[n % 4];
        g.fillRect(
          fx + back * 0.4 * q * q + rnd(-0.035, 0.035) * em,
          lerp(y0, y1, q),
          em * 0.011,
          em * rnd(0.01, 0.04),
        );
      }
      if (head === 1)
        for (let n = 0; n < 3; n++)
          bits.add(
            fx + back * 0.4,
            ground,
            rnd(-1.5, 1.5) * em,
            -rnd(0.4, 1.7) * em,
            rnd(0.16, 0.34),
            colors[n % 4],
          );
    }
    if (out < 1)
      putAt(g, funnel, fx, fy, {
        a: clamp((way(t) - way(t - 30)) * -2.2, -0.2, 0.2),
        o: 1 - out,
      });

    // The rule goes along the top and sweeps what is over off the end.
    const come = easeOut(span(t, STRIKE[0] - 170, STRIKE[0])),
      gone = easeOut(span(t, STRIKE[1] - 10, STRIKE[1] + 180));
    if (come > 0 && gone < 1) {
      if (strike > 0.1 && strike < 1)
        for (let n = 0; n < 7; n++)
          bits.add(
            Math.min(ruleX + em * rnd(0, 0.2), w / 2 + em * 0.03),
            -h / 2 - rnd(0, 0.1) * em,
            rnd(0.3, 2.6) * em,
            rnd(-1.2, 0) * em,
            strike > 0.75 ? rnd(0.3, 0.55) : rnd(0.12, 0.24),
            colors[n % 4],
          );
      putAt(
        g,
        rule,
        ruleX - (1 - come) * em * 0.7 + gone * em * 0.5,
        -h / 2 - ((1 - come) * 0.7 + gone * 0.8) * em,
        {
          a: -0.05 - (1 - come) * 0.3 - gone * 0.35,
          o: Math.min(1, come * 1.6) * (1 - gone),
        },
      );
    }
    bits.step(sec);
  };
  step(0, 0, 0);
  const painted = frames(f.cv, STRIKE[1] + 300, step);
  await settle(layer, 180, STRIKE[1] + 60);
  sand?.remove();
  pale.remove();
  await painted;
  f.cv.remove();
}

/* ---------- the celebration ---------- */

// Outlines of radius 1: a star, a Christmas star with long rays, a flower of ice.
const SHAPES = [
  Array.from({ length: 10 }, (_, i) => (i % 2 ? 0.46 : 1)),
  Array.from({ length: 16 }, (_, i) => (i % 2 ? 0.34 : i % 4 ? 0.66 : 1)),
  Array.from({ length: 12 }, (_, i) => (i % 2 ? 0.55 : 1)),
].map((rs) =>
  rs.map((r, i) => {
    const a = (i / rs.length) * TAU - TAU / 4;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }),
);
/** A star of sand, heaped along its outline and thin in the middle, and where its grains are. */
function sandStar(shape, r, c, k) {
  const tile = sandTile(c),
    path = (g, z = 1) => {
      g.beginPath();
      shape.forEach(([x, y]) => g.lineTo(x * r * z, y * r * z));
      g.closePath();
    },
    size = [r * 2.6, r * 2.6, r * 1.3, r * 1.3, k];
  const ink = pic(...size, (g) => {
      g.lineJoin = "round";
      path(g, 0.94);
      g.fillStyle = "rgba(0,0,0,.5)";
      g.fill();
      g.lineWidth = r * 0.19;
      g.strokeStyle = "#000";
      g.stroke();
      path(g, 0.36);
      g.lineWidth = r * 0.1;
      g.stroke();
      // Loose grains round it, and gaps in it.
      for (let i = 0; i < 420; i++) {
        const q = rnd(0, shape.length),
          [x0, y0] = shape[Math.floor(q)],
          [x1, y1] = shape[(Math.floor(q) + 1) % shape.length],
          u = q % 1,
          s = r * rnd(0.012, 0.028);
        g.globalCompositeOperation = i % 3 ? "source-over" : "destination-out";
        g.fillStyle = "#000";
        g.fillRect(
          (lerp(x0, x1, u) + rnd(-0.13, 0.13)) * r,
          (lerp(y0, y1, u) + rnd(-0.13, 0.13)) * r,
          s,
          s,
        );
      }
    }),
    img = pic(...size, (g) => {
      put(g, ink, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = g.createPattern(tile, "repeat");
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      g.restore();
      // Light on the upper left of every ridge, shade on the other side.
      g.globalCompositeOperation = "source-atop";
      g.lineJoin = "round";
      for (const [d, a] of [
        [-0.035, "rgba(255,246,220,.5)"],
        [0.045, "rgba(52,30,8,.5)"],
      ])
        for (const z of [0.94, 0.36]) {
          g.save();
          g.translate(d * r, d * r);
          path(g, z);
          g.strokeStyle = a;
          g.lineWidth = r * 0.055;
          g.stroke();
          g.restore();
        }
    });
  const dots = Array.from({ length: 150 }, () => {
    const q = rnd(0, shape.length),
      [x0, y0] = shape[Math.floor(q)],
      [x1, y1] = shape[(Math.floor(q) + 1) % shape.length],
      z = Math.random() < 0.7 ? rnd(0.86, 1.03) : rnd(0.2, 0.9);
    return [lerp(x0, x1, q % 1) * z * r, lerp(y0, y1, q % 1) * z * r];
  });
  return { img, dots, colors: grainsOf(c), shape };
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 1.5),
    own = [...new Set(bands)],
    GOLD = "#c4a46b",
    CREAMY = "#e9dcbc",
    tints = [GOLD, ...own, CREAMY],
    r = H * 0.088,
    kinds = SHAPES.flatMap((s, i) =>
      [tints[i % tints.length], tints[(i + 1) % tints.length]].map((c) =>
        sandStar(s, r, c, k),
      ),
    );
  const all = grains(g, H),
    dust = [];
  // Stars all round the cards, wherever there is room for one.
  const spots = [
    [0.105, 0.2],
    [0.895, 0.33],
    [0.3, 0.13],
    [0.7, 0.13],
    [0.09, 0.56],
    [0.915, 0.66],
    [0.5, 0.115],
    [0.235, 0.36],
    [0.77, 0.46],
    [0.225, 0.74],
    [0.785, 0.8],
  ]
    .map(([x, y]) => [x * W, y * H])
    .filter(([x, y]) =>
      cards.every(
        (c) =>
          Math.abs(x - c.x) > c.w / 2 + r * 0.75 ||
          Math.abs(y - c.y) > c.h / 2 + r * 0.75,
      ),
    )
    .map(([x, y], i) => ({
      x,
      y,
      s: kinds[i % kinds.length],
      z: rnd(0.8, 1.15),
      a: rnd(-0.2, 0.2),
      t0: 60 + i * 95 + rnd(0, 40),
      spin: i % 2 ? 1 : -1,
    }));
  // Low dunes along the foot, in layers of the colours.
  const ridge = (x, i) =>
    H *
    (0.03 * i +
      0.028 * Math.sin((x / W) * 7 + i * 1.7) +
      0.016 * Math.sin((x / W) * 15 + i * 2.9) -
      0.07 * smooth(Math.abs((x / W) * 2 - 1)));
  const dunes = pic(W, H * 0.24, 0, 0, k, (q) => {
    [CREAMY, own[0], GOLD, own.at(-1), GOLD].forEach((c, i) => {
      q.beginPath();
      q.moveTo(0, H * 0.3);
      for (let x = 0; x <= W + 8; x += 8) q.lineTo(x, H * 0.1 + ridge(x, i));
      q.lineTo(W, H * 0.3);
      q.closePath();
      q.save();
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.fillStyle = q.createPattern(sandTile(c), "repeat");
      q.fill();
      q.restore();
      q.save();
      q.clip();
      q.fillStyle = lin(q, 0, H * 0.03 * i, 0, H * (0.13 + 0.03 * i), [
        [0, "rgba(255,244,214,.3)"],
        [0.5, "rgba(255,244,214,0)"],
        [1, "rgba(36,20,4,.5)"],
      ]);
      q.fillRect(0, 0, W, H * 0.3);
      q.restore();
    });
  });
  const spouts = [0.04, 0.16, 0.335, 0.665, 0.84, 0.96].map((u, i) => ({
    x: u * W,
    t0: 80 + (i % 3) * 110,
    c: grainsOf(tints[i % tints.length]),
    lean: (0.5 - u) * 0.22,
    v: (Math.abs(u - 0.5) > 0.2 ? 1.75 : 0.85) * H,
    ph: i * 1.3,
  }));
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const n = dt / 16.7;
    for (const s of spouts) {
      const on = span(t, s.t0, s.t0 + 160) * (1 - span(t, 1250, 1600));
      if (on <= 0) continue;
      // The jet sways, so that the sand comes down in curls.
      const a = -TAU / 4 + s.lean + Math.sin(t / 150 + s.ph) * 0.17;
      for (let i = 0; i < 17 * n * on; i++) {
        const v = s.v * rnd(0.72, 1) * (0.6 + 0.4 * on),
          b = a + rnd(-0.05, 0.05) + rnd(-0.05, 0.05);
        all.add(
          s.x + rnd(-1, 1) * H * 0.008,
          H * 0.9 + rnd(0, 0.03) * H,
          Math.cos(b) * v,
          Math.sin(b) * v,
          rnd(0.7, 1.25),
          s.c[i % 4],
          H * rnd(0.0022, 0.0052),
        );
      }
    }
    for (const s of spots) {
      const a = t - s.t0;
      if (a < 0) continue;
      const q = easeInOut(span(a, 0, 340)),
        end = a - 720 - (s.t0 % 90);
      if (end < 90) {
        g.save();
        g.translate(s.x, s.y);
        g.rotate(s.a);
        const z = s.z * (1 + 0.1 * Math.sin(Math.PI * span(a, 320, 460)));
        g.scale(z, z);
        g.globalAlpha = (1 - span(end, 0, 90)) * out;
        if (q < 1) {
          // As far as the thread of sand has drawn it.
          g.beginPath();
          g.moveTo(0, 0);
          g.arc(0, 0, r * 1.4, -TAU / 4, -TAU / 4 + TAU * q);
          g.closePath();
          g.clip();
        }
        put(g, s.s.img, 0, 0);
        g.restore();
        if (q < 1) {
          const e = q * s.s.shape.length,
            [x0, y0] = s.s.shape[Math.floor(e)],
            [x1, y1] = s.s.shape[(Math.floor(e) + 1) % s.s.shape.length],
            hx = s.x + lerp(x0, x1, e % 1) * r * s.z,
            hy = s.y + lerp(y0, y1, e % 1) * r * s.z;
          for (let i = 0; i < 9 * n; i++)
            all.add(
              hx + rnd(-1, 1) * H * 0.006,
              hy - H * rnd(0, 0.05),
              rnd(-0.05, 0.05) * H,
              rnd(0.1, 0.35) * H,
              rnd(0.1, 0.3),
              s.s.colors[i % 4],
              H * rnd(0.002, 0.0045),
            );
        }
      }
      if (end >= 0 && !s.blown) {
        // A breath of wind turns it into a whirl, and it is gone.
        s.blown = true;
        s.s.dots.forEach(([x, y], i) =>
          dust.push({
            cx: s.x,
            cy: s.y,
            d: Math.hypot(x, y) * s.z,
            a: Math.atan2(y, x) + s.a,
            w: s.spin * rnd(4.5, 7),
            v: rnd(0.1, 0.42) * H,
            up: rnd(0.02, 0.2) * H,
            age: 0,
            life: rnd(0.45, 0.95),
            c: s.s.colors[i % 4],
            s: H * rnd(0.0028, 0.0056),
          }),
        );
      }
    }
    for (const p of dust) {
      p.age += sec;
      const f = p.age / p.life;
      if (f >= 1) continue;
      p.d += p.v * sec * (0.35 + f);
      p.a += (p.w * sec) / (0.7 + 2 * f);
      g.globalAlpha = (1 - f * f) * out;
      g.fillStyle = p.c;
      g.fillRect(
        p.cx + Math.cos(p.a) * p.d,
        p.cy + Math.sin(p.a) * p.d - p.up * f,
        p.s,
        p.s,
      );
    }
    g.globalAlpha = 1;
    all.step(sec, 1.55, 0.5, out);
    const low = 1 - easeOut(span(t, 0, 260)) + (1 - out) ** 2;
    putAt(g, dunes, 0, H * (0.83 + 0.2 * low));
  });
}

export const reveal = { carry, exit, color, cheer, gap: 120 };
