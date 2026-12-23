// After the rain of numbers: the number comes to the centre as if it lay on water, every
// drop that falls on it sending ripples through its digits. For the colour drops of the band
// colour fall on it, splash, run together and level into the card. The celebration is a
// shower on a dark floor: golden drops, stars and flakes, each with its ring of splash.
import { easeOut, pick, rnd } from "../paintKit.js";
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
import { glyph } from "./rain.js";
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

/** A falling drop, its round foot at 0, 0, s wide and three times as long. inks: light, body,
    shade. */
const paintDrop = (s, k, [light, body, dark]) =>
  pic(s * 1.4, s * 3.4, s * 0.7, s * 2.7, k, (g) => {
    g.beginPath();
    g.moveTo(0, -s * 2.6);
    g.bezierCurveTo(s * 0.1, -s * 1.4, s * 0.5, -s * 0.7, s * 0.5, 0);
    g.bezierCurveTo(s * 0.5, s * 0.62, -s * 0.5, s * 0.62, -s * 0.5, 0);
    g.bezierCurveTo(-s * 0.5, -s * 0.7, -s * 0.1, -s * 1.4, 0, -s * 2.6);
    g.fillStyle = lin(g, -s * 0.5, 0, s * 0.5, 0, [
      [0, light],
      [0.35, body],
      [1, dark],
    ]);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = lin(g, 0, -s * 2.6, 0, -s * 0.4, [
      [0, light],
      [1, "rgba(255,255,255,0)"],
    ]);
    g.fillRect(-s, -s * 3, s * 2, s * 3);
    g.restore();
    g.fillStyle = "rgba(255,255,255,.8)";
    disc(g, -s * 0.2, -s * 0.1, s * 0.07, s * 0.2, 0.25);
    g.fill();
  });
/** A bead thrown up by a splash. */
const paintBead = (s, k, [light, body, dark]) =>
  pic(s * 2, s * 2, s, s, k, (g) => {
    g.fillStyle = rad(g, -s * 0.35, -s * 0.4, 0, 0, 0, s, [
      [0, "#ffffff"],
      [0.2, light],
      [0.6, body],
      [1, dark],
    ]);
    disc(g, 0, 0, s * 0.94);
    g.fill();
  });
/** "r,g,b" of a colour, "#rrggbb" or "rgba(…)". */
const rgbOf = (c) =>
  c[0] === "#"
    ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join()
    : c.match(/\d+,\d+,\d+/)[0];
const WATER = ["#f2fff6", "#a9d3bf", "#4e8a74"];

/** One ring on the water: a lit crest and the shade behind it. */
function ring(g, x, y, rx, ry, width, o, ink = "226,248,234") {
  if (o <= 0 || rx <= 0) return;
  g.lineWidth = width * 1.8;
  g.strokeStyle = `rgba(3,18,14,${o * 0.35})`;
  disc(g, x, y + width, rx * 0.985, ry * 0.985);
  g.stroke();
  g.lineWidth = width;
  g.strokeStyle = `rgba(${ink},${o})`;
  disc(g, x, y, rx, ry);
  g.stroke();
}

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv,
    loose = looseDigits(o),
    f = field(card, number, { pad: 1.7 }),
    { g, em, k } = f;
  travel({ ...o, kx: o.ky }, { peak: 1.13, up: 0.03 });
  if (rv) rv.gone = true;
  // The digits as pictures, to be drawn in strips while the water moves them.
  const cs = getComputedStyle(number),
    shadows = [
      ...cs.textShadow.matchAll(
        /(rgba?\([^)]+\)) ([\d.-]+)px ([\d.-]+)px ([\d.-]+)px/g,
      ),
    ],
    ink = pic(em, 1, 0, 0, 1, () => {}).g;
  ink.font = `${cs.fontWeight} ${em}px ${cs.fontFamily}`;
  const m = ink.measureText("0"),
    base = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
  const digits = loose.els.map((e) =>
    pic(em * 1.4, em * 1.5, em * 0.7, em * 0.75, k, (q) => {
      q.font = ink.font;
      q.textAlign = "center";
      q.fillStyle = cs.color;
      for (const [, c, x, y, b] of shadows) {
        q.shadowColor = c;
        q.shadowOffsetX = x * k;
        q.shadowOffsetY = y * k;
        q.shadowBlur = b * k;
        q.fillText(e.textContent, 0, base);
      }
      q.shadowColor = "transparent";
      q.fillText(e.textContent, 0, base);
    }),
  );
  const drop = paintDrop(em * 0.085, k, WATER),
    bead = paintBead(em * 0.03, k, WATER);
  // Drops that hit it, and where: each sends a ring through the digits.
  const hits = [
    [130, -0.05, 0.05],
    [300, 0.75, -0.12],
    [440, -0.8, 0.12],
    [590, 0.3, 0.2],
  ].map(([at, x, y]) => ({
    at,
    x: x * em,
    y: y * em,
    beads: Array.from({ length: 7 }, () => ({
      vx: rnd(-1.6, 1.6) * em,
      vy: rnd(-2.6, -1.2) * em,
      s: rnd(0.5, 1.1),
    })),
  }));
  const LINE = 2;
  frames(f.cv, ms - 16, (t) => {
    f.wipe();
    const q = smooth(span(t, 40, ms * 0.72)),
      calm = 1 - smooth(span(t, ms * 0.62, ms * 0.92)),
      wet = smooth(span(t, 100, 190)) * calm;
    for (const h of hits) {
      const s = t - h.at;
      if (s < -170) continue;
      if (s < 0) {
        const u = 1 + s / 170;
        putAt(g, drop, h.x, lerp(h.y - em * 2.4, h.y, u * u), { o: u * 3 });
        continue;
      }
      for (let i = 0; i < 3; i++) {
        const u = (s - i * 85) / 560;
        if (u <= 0 || u >= 1) continue;
        const r = easeOut(u) * em * (1.75 - i * 0.3);
        ring(g, h.x, h.y, r, r * 0.46, em * 0.017 * (1.3 - u), (1 - u) * 0.75);
      }
      for (const b of h.beads) {
        const v = s / 1000,
          y = h.y + b.vy * v + em * 7.5 * v * v;
        if (y > h.y + em * 0.1) continue;
        putAt(g, bead, h.x + b.vx * v, y, { sx: b.s });
      }
    }
    // Still water at both ends: there the digits are the page's own.
    const drawn = wet > 0.01;
    loose.els.forEach((e, i) => {
      const x = lerp(loose.from[i], loose.to[i], q);
      loose.place(i, x);
      e.style.opacity = drawn ? 0 : 1;
      if (!drawn) return;
      const s = digits[i];
      for (let y = 0; y < s.h; y += LINE) {
        const v = y - s.oy;
        let dx = Math.sin(v / (em * 0.075) - t / 52) * 0.009;
        for (const h of hits) {
          const d = Math.abs(v - h.y) + Math.abs(x - h.x) * 0.35,
            front = easeOut(span(t - h.at, 0, 560)) * em * 0.95,
            near = Math.exp(-(((d - front) / (em * 0.2)) ** 2));
          if (t > h.at)
            dx += Math.sin((d - front) / (em * 0.07)) * near * 0.032;
        }
        g.drawImage(
          s.cv,
          0,
          y * k,
          s.cv.width,
          LINE * k,
          x - s.ox + dx * em * wet,
          v,
          s.w,
          LINE + 0.4,
        );
      }
    });
  }).then(() => {
    loose.end();
    f.cv.remove();
  });
}
// The rain fades by itself (scenes/rain.js); what is left goes with it.
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }],
    {
      duration: ms * 0.88,
      fill: "forwards",
    },
  );

/**
 * The outline of a liquid: where dist(x, y) is 0 on a net of points s apart over -X…X,
 * -Y…Y, as closed curves in g's path.
 */
function outline(g, X, Y, s, dist) {
  const nx = Math.ceil((X * 2) / s) + 1,
    ny = Math.ceil((Y * 2) / s) + 1,
    v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++)
      v[j * nx + i] =
        i && j && i < nx - 1 && j < ny - 1 ? dist(i * s - X, j * s - Y) : s;
  // Every crossed side of the net has a number; next leads from one to the one after it.
  const next = new Map(),
    at = new Map(),
    side = (i, j, down) => {
      const a = v[j * nx + i],
        b = v[down ? (j + 1) * nx + i : j * nx + i + 1],
        q = a / (a - b),
        id = (j * nx + i) * 2 + (down ? 1 : 0);
      if (!at.has(id))
        at.set(id, [
          (i + (down ? 0 : q)) * s - X,
          (j + (down ? q : 0)) * s - Y,
        ]);
      return id;
    };
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const c =
        (v[j * nx + i] < 0 ? 8 : 0) |
        (v[j * nx + i + 1] < 0 ? 4 : 0) |
        (v[(j + 1) * nx + i + 1] < 0 ? 2 : 0) |
        (v[(j + 1) * nx + i] < 0 ? 1 : 0);
      if (!c || c === 15) continue;
      const T = () => side(i, j, false),
        B = () => side(i, j + 1, false),
        L = () => side(i, j, true),
        R = () => side(i + 1, j, true),
        go = (a, b) => next.set(a, b);
      // With the liquid always on the same hand.
      if (c === 1) go(B(), L());
      else if (c === 2) go(R(), B());
      else if (c === 3) go(R(), L());
      else if (c === 4) go(T(), R());
      else if (c === 5) (go(T(), L()), go(B(), R()));
      else if (c === 6) go(T(), B());
      else if (c === 7) go(T(), L());
      else if (c === 8) go(L(), T());
      else if (c === 9) go(B(), T());
      else if (c === 10) (go(L(), B()), go(R(), T()));
      else if (c === 11) go(R(), T());
      else if (c === 12) go(L(), R());
      else if (c === 13) go(B(), R());
      else if (c === 14) go(L(), B());
    }
  g.beginPath();
  while (next.size) {
    const [first] = next.keys(),
      pts = [];
    for (let id = first; next.has(id);) {
      pts.push(at.get(id));
      const to = next.get(id);
      next.delete(id);
      id = to;
    }
    const n = pts.length,
      mid = (i) => [
        (pts[i % n][0] + pts[(i + 1) % n][0]) / 2,
        (pts[i % n][1] + pts[(i + 1) % n][1]) / 2,
      ];
    g.moveTo(...mid(0));
    for (let i = 1; i <= n; i++) g.quadraticCurveTo(...pts[i % n], ...mid(i));
    g.closePath();
  }
}

async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 0.8, r: 0.8, t: 3.2, b: 0.8 } }),
    { g, w, h, em, corner, k } = f,
    inks = [tone(band, 0.55), band, tone(band, -0.35)],
    drop = paintDrop(em * 0.2, k, inks),
    bead = paintBead(em * 0.05, k, inks);
  // Two rows of big drops and one between them, falling in no order.
  const n = Math.max(3, Math.round(w / (em * 0.62))),
    drops = [];
  for (const [j, y] of [
    [0, -0.27],
    [1, 0.02],
    [0, 0.29],
  ])
    for (let i = 0; i < n - j; i++)
      drops.push({
        x: ((i + 0.5 + j / 2) / n - 0.5) * w * 0.94 + rnd(-0.05, 0.05) * em,
        y: (y + rnd(-0.04, 0.04)) * h,
        r: em * rnd(0.3, 0.42),
        sort: Math.random(),
      });
  drops.sort((a, b) => a.sort - b.sort);
  const LAST = 660,
    FLAT = 940,
    FALL = 210;
  drops.forEach((p, i) => {
    p.at = 90 + ((LAST - 90) * i) / (drops.length - 1);
    p.beads = Array.from({ length: 7 }, () => {
      const a = rnd(-Math.PI, 0);
      return {
        vx: Math.cos(a) * rnd(1.2, 3.2) * em,
        vy: (Math.sin(a) * 2.4 - 1.1) * em,
        s: rnd(0.45, 1.15),
      };
    });
  });
  const body = lin(g, 0, -h / 2, 0, h / 2, [
      [0, tone(band, 0.1)],
      [0.4, band],
      [1, tone(band, -0.07)],
    ]),
    join = em * 0.17;
  const shown = new Promise((r) => setTimeout(r, FLAT - 30)).then(() =>
    settle(layer, 180),
  );
  await Promise.race([
    frames(f.cv, FLAT + 600, (t) => {
      f.wipe();
      const level = smooth(span(t, LAST - 60, FLAT - 40)),
        down = drops.filter((p) => t > p.at);
      const shape = () => {
        if (level >= 1) return cardPath(g, w, h, corner);
        for (const p of down) {
          const s = t - p.at;
          // It spreads past its size, draws back and goes on slowly spreading.
          p.now =
            p.r * easeBack(span(s, 0, 190)) * (1 + 0.32 * span(s, 150, 800));
        }
        const c = Math.min(corner, h / 2);
        outline(g, w / 2 + em * 0.55, h / 2 + em * 0.55, em * 0.05, (x, y) => {
          let d = 1e3;
          for (const p of down) {
            const e = Math.hypot((x - p.x) / 1.15, y - p.y) - p.now,
              q = Math.max(0, join - Math.abs(d - e)) / join;
            d = Math.min(d, e) - q * q * join * 0.25;
          }
          const bx = Math.abs(x) - w / 2 + c,
            by = Math.abs(y) - h / 2 + c,
            flat =
              Math.hypot(Math.max(bx, 0), Math.max(by, 0)) +
              Math.min(Math.max(bx, by), 0) -
              c;
          return lerp(d, flat, level);
        });
      };
      if (down.length) {
        shape();
        g.save();
        g.translate(0, em * 0.05);
        g.fillStyle = `rgba(3,18,14,${0.42 * (1 - level * 0.6)})`;
        g.fill();
        g.restore();
        g.fillStyle = body;
        g.fill();
        // Light from above on its rounded rim, shade below; both go as it levels.
        g.save();
        g.clip();
        g.lineJoin = "round";
        for (const [dy, c, wide] of [
          [-0.022, tone(band, -0.55, 0.5), 0.1],
          [0.03, tone(band, 0.6, 0.55), 0.075],
          [0.018, "rgba(255,255,255,.6)", 0.022],
        ]) {
          g.save();
          g.globalAlpha = 1 - level;
          g.translate(0, dy * em);
          g.lineWidth = wide * em;
          g.strokeStyle = c;
          g.stroke();
          g.restore();
        }
        for (const p of down) {
          const s = t - p.at;
          g.globalAlpha = (1 - level) * 0.7;
          g.fillStyle = "#ffffff";
          disc(
            g,
            p.x - p.now * 0.42,
            p.y - p.now * 0.5,
            p.now * 0.2,
            p.now * 0.08,
            -0.5,
          );
          g.fill();
          g.globalAlpha = 1;
          const u = s / 420;
          if (u >= 1) continue;
          const r = easeOut(u) * em * 0.85;
          g.lineWidth = em * 0.03 * (1.1 - u);
          g.strokeStyle = tone(band, 0.5, (1 - u) * 0.6);
          disc(g, p.x, p.y, r, r * 0.62);
          g.stroke();
        }
        g.restore();
      }
      for (const p of drops) {
        const s = t - p.at;
        if (s < -FALL) continue;
        if (s < 0) {
          const u = 1 + s / FALL;
          putAt(g, drop, p.x, lerp(p.y - em * 3, p.y, u ** 1.7), {
            sx: (p.r / em) * 2.7,
            o: u * 4,
          });
          continue;
        }
        for (const b of p.beads) {
          const v = s / 1000,
            y = p.y + b.vy * v + em * 11 * v * v;
          if (v > 0.5) continue;
          putAt(g, bead, p.x + b.vx * v, y, {
            sx: b.s * (1 - span(v, 0.3, 0.5)),
          });
        }
      }
    }),
    shown,
  ]);
  await shown;
  f.cv.remove();
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.025,.975)", offset: 0.35 },
      { transform: "scale(.99,1.012)", offset: 0.7 },
      { transform: "scale(1)" },
    ],
    { duration: 300, easing: "ease-in-out" },
  );
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    s0 = H * 0.024;
  const paints = [
    ["#fffbe8", "#e6c57c", "#8d6829"],
    ["#fffbe8", "#e6c57c", "#8d6829"],
    ["#ffffff", "#efe6cb", "#a59468"],
    ["#eef8ff", "#8fb0bd", "#476775"],
    ...bands.flatMap((b) => [
      [tone(b, 0.6), b, tone(b, -0.35)],
      [tone(b, 0.75), tone(b, 0.25), tone(b, -0.15)],
    ]),
  ];
  const kinds = paints.map((p, i) => ({
    drop: paintDrop(s0, k, p),
    bead: paintBead(s0 * 0.36, k, p),
    // Among the drops the signs of the scene: a star or a flake, drawing a tail of its own.
    sign: pic(s0 * 3.2, s0 * 10, s0 * 1.6, s0 * 8.4, k, (q) => {
      for (let j = 5; j >= 0; j--) {
        q.globalAlpha = (1 - j / 6) ** 1.8;
        glyph(
          q,
          i % 2 ? "*" : "+",
          0,
          -j * s0 * 1.35,
          s0 * (2 - j * 0.16),
          p[j ? 1 : 0],
        );
      }
    }),
    ink: rgbOf(p[0]),
    // Light it throws on the wet floor.
    glow: pic(200, 80, 100, 40, 0.5, (q) => {
      q.scale(1, 0.4);
      q.fillStyle = rad(q, 0, 0, 0, 0, 0, 100, [
        [0, `rgba(${rgbOf(p[1])},.5)`],
        [0.5, `rgba(${rgbOf(p[1])},.16)`],
        [1, `rgba(${rgbOf(p[1])},0)`],
      ]);
      q.fillRect(-100, -100, 200, 200);
    }),
  }));
  const free = (x, y) =>
    cards.every(
      (c) =>
        Math.abs(x - c.x) > c.w / 2 + s0 || Math.abs(y - c.y) > c.h / 2 + s0,
    );
  const drops = [];
  for (let i = 0; i < 210; i++) {
    let x, y;
    const c = i % 8 === 0 && pick(cards);
    if (c) {
      // On the top edge of a card.
      x = c.x + rnd(-0.46, 0.46) * c.w;
      y = c.y - c.h / 2;
    } else
      // Clear of the cards, or behind one where they leave hardly any floor.
      for (let tries = 0; tries < 20; tries++) {
        x = rnd(-0.02, 1.02) * W;
        y = H * (0.5 + 0.5 * Math.sqrt(Math.random()));
        if (free(x, y)) break;
      }
    const z = c ? 0.62 : 0.35 + 0.9 * ((y / H - 0.5) / 0.5);
    drops.push({
      x,
      y,
      z,
      edge: !!c,
      at: 130 + (i / 210) * 1420 + rnd(-60, 60),
      fall: 330 / (0.7 + 0.5 * z),
      kind: pick(kinds),
      sign: !c && i % 5 === 1,
      turn: rnd(-0.4, 0.4),
      beads: Array.from({ length: c ? 7 : 5 }, () => {
        const a = rnd(-Math.PI * 0.92, -Math.PI * 0.08);
        return {
          vx: Math.cos(a) * H * rnd(0.06, 0.2),
          vy: Math.sin(a) * H * rnd(0.2, 0.42),
          s: rnd(0.4, 1.1),
        };
      }),
    });
  }
  drops.sort((a, b) => a.y - b.y);
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalAlpha = out;
    for (const p of drops) {
      const s = t - p.at;
      if (s <= 0 || p.edge) continue;
      const size = p.z * (p.sign ? 1.5 : 1);
      putAt(g, p.kind.glow, p.x, p.y, {
        sx: (size * H * 0.12) / 100,
        o: 1 - span(s, 0, 620),
      });
      for (let i = 0; i < 2; i++) {
        const u = (s - i * 110) / 620;
        if (u <= 0 || u >= 1) continue;
        const r = easeOut(u) * H * 0.075 * size * (1 - i * 0.35);
        ring(
          g,
          p.x,
          p.y,
          r,
          r * 0.33,
          H * 0.0032 * size * (1.4 - u),
          (1 - u) * 0.9,
          p.kind.ink,
        );
      }
    }
    for (const p of drops) {
      const s = t - p.at;
      if (s < -p.fall) continue;
      if (s < 0) {
        const u = 1 + s / p.fall;
        putAt(
          g,
          p.sign ? p.kind.sign : p.kind.drop,
          p.x,
          lerp(p.y - H * 1.05, p.y, u ** 1.25),
          { sx: p.z, sy: p.sign ? p.z : p.z * (1 + u * 0.5) },
        );
        continue;
      }
      const v = s / 1000;
      if (v > 0.6) continue;
      for (const b of p.beads) {
        const y = b.vy * v + H * 1.15 * v * v;
        // Off the card's edge they fall on; on the floor they are gone.
        if (y > 0 && !p.edge) continue;
        putAt(g, p.kind.bead, p.x + b.vx * v * p.z, p.y + y * p.z, {
          sx: b.s * p.z,
          o: 1 - span(v, 0.35, 0.6),
        });
      }
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
