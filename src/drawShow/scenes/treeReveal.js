// After the Christmas tree: the figures come off their glass balls and the string of fairy
// lights unwinds from the tree and goes along, round the number. For the colour it winds on
// into the shape of the card, its bulbs light one after another in the band colour and their
// light runs together. The celebration hangs the stage with fir, glass balls and lights.
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import {
  box,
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
import { brassCap, glassBall, paintBough, TINTS } from "./tree.js";

const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${n >> 16},${(n >> 8) & 255},${n & 255}`;
};
const WARM = ["#fffdf4", "#ffe9c0", "#c79a5c"];

/** A little glass bulb in its socket at 0, 0, pointing up, about s high. */
const paintBulb = (s, k, [light, body, deep]) =>
  pic(s * 1.2, s * 1.5, s * 0.6, s * 1.3, k, (g) => {
    g.beginPath();
    g.moveTo(-s * 0.17, -s * 0.22);
    g.bezierCurveTo(-s * 0.42, -s * 0.5, -s * 0.24, -s * 0.9, 0, -s * 1.14);
    g.bezierCurveTo(
      s * 0.24,
      -s * 0.9,
      s * 0.42,
      -s * 0.5,
      s * 0.17,
      -s * 0.22,
    );
    g.closePath();
    g.fillStyle = rad(g, -s * 0.06, -s * 0.52, 0, 0, -s * 0.55, s * 0.55, [
      [0, light],
      [0.42, body],
      [1, deep],
    ]);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.75)";
    disc(g, -s * 0.12, -s * 0.62, s * 0.045, s * 0.13, 0.25);
    g.fill();
    box(g, -s * 0.16, -s * 0.25, s * 0.32, s * 0.3, s * 0.05);
    g.fillStyle = lin(g, -s * 0.16, 0, s * 0.16, 0, [
      [0, "#0e3226"],
      [0.35, "#4d8069"],
      [1, "#0a241b"],
    ]);
    g.fill();
  });

/** The box of every figure in el, left to right, as the page sees them. */
function figures(el) {
  const out = [],
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    [...n.data].forEach((ch, i) => {
      if (!ch.trim()) return;
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      out.push({ ch, b: range.getBoundingClientRect() });
    });
  return out;
}
/** Every figure comes off its glass ball by itself. False if they do not match. */
function liftFigures({ card, number, finals, ms, delay = 0 }) {
  const from = finals.flatMap(figures),
    to = figures(number);
  if (finals.length < 2 || from.length !== to.length) return false;
  const cb = card.getBoundingClientRect(),
    q = cb.width / card.offsetWidth || 1,
    cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize);
  const spans = to.map(({ ch, b }, i) => {
    const s = document.createElement("span"),
      f = from[i].b,
      dx = (f.left + f.width / 2 - b.left - b.width / 2) / q,
      dy = (f.top + f.height / 2 - b.top - b.height / 2) / q,
      k0 = f.height / b.height,
      side = i - (to.length - 1) / 2;
    s.className = "cx";
    s.textContent = ch;
    s.style.cssText = `left:${(b.left - cb.left) / q}px;top:${(b.top - cb.top) / q}px;font-size:${em}px;line-height:${b.height / q}px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:0;white-space:nowrap;color:${cs.color};text-shadow:${cs.textShadow};z-index:3`;
    card.append(s);
    const move = (x, y, a, k) =>
      `translate(${x}px, ${y}px) rotate(${a}deg) scale(${k})`;
    s.animate(
      [
        { transform: move(dx, dy, 0, k0), easing: "cubic-bezier(.4,0,.4,1)" },
        {
          transform: move(dx * 1.04, dy + em * 0.05, side * -5, k0 * 1.1),
          offset: 0.16,
          easing: "cubic-bezier(.45,0,.25,1)",
        },
        {
          transform: move(side * em * 0.07, -em * 0.1, side * 3, 1.12),
          offset: 0.68,
          easing: "ease-in-out",
        },
        { transform: move(0, 0, 0, 1) },
      ],
      { duration: ms, delay, fill: "backwards" },
    );
    return s;
  });
  const own = number.animate([{ opacity: 0 }, { opacity: 0 }], {
    duration: ms,
    delay,
    fill: "backwards",
  });
  own.onfinish = own.oncancel = () => spans.forEach((s) => s.remove());
  return true;
}

const TURNS = 2.2,
  SPIN = 0.00042; // turns of the loose ring a millisecond
/** Where light i of n hangs in the loose ring round the number, t ms on. */
const inRing = (f, i, n, t) => {
  const u = (i / n) * TURNS,
    a = (u + t * SPIN) * TAU - TAU * 0.3,
    q = 1 + 0.13 * Math.sin(u * 3.1) + 0.03 * Math.sin(t / 210 + i * 0.7);
  return { a, r: q };
};
const RX = 0.64,
  RY = 0.84;

/** The string and its bulbs; lights: { x, y, s, big, hot, o }, big from a point to a bulb. */
function drawString(f, lights, { bulb, glow, rays, wire }) {
  const { g, em } = f;
  const path = (from, to, dy) => {
    g.beginPath();
    for (let i = from; i < to; i++) {
      const l = lights[i],
        b = lights[i + 1] ?? l,
        x = (l.x + b.x) / 2,
        y = (l.y + b.y) / 2 + dy;
      if (i > from) g.quadraticCurveTo(l.x, l.y + dy, x, y);
      else g.moveTo(from ? x : l.x, from ? y : l.y + dy);
    }
    g.stroke();
  };
  // The part inside the card can go before the rest: wire is [round it, inside it].
  const rim = lights.findIndex((l) => l.rim === false),
    parts =
      rim < 0
        ? [[0, lights.length]]
        : [
            [0, rim],
            [rim - 1, lights.length],
          ];
  parts.forEach(([from, to], i) => {
    if (wire[i] <= 0) return;
    g.lineJoin = "round";
    g.globalAlpha = wire[i];
    g.strokeStyle = "#0b2a20";
    g.lineWidth = em * 0.02;
    path(from, to, em * 0.006);
    g.strokeStyle = "#467a63";
    g.lineWidth = em * 0.007;
    path(from, to, -em * 0.002);
  });
  g.globalCompositeOperation = "lighter";
  for (const l of lights) {
    const r = l.s * lerp(1, 1.5, l.big);
    g.globalAlpha = clamp(l.hot * 0.5 * l.o, 0, 1);
    g.drawImage(glow.cv, l.x - r, l.y - r, r * 2, r * 2);
    if (l.big < 1) {
      const b = l.s * 0.26;
      g.globalAlpha = (1 - l.big) * l.o;
      g.drawImage(rays.cv, l.x - b, l.y - b, b * 2, b * 2);
    }
  }
  g.globalCompositeOperation = "source-over";
  lights.forEach((l, i) => {
    if (l.big <= 0 || l.o <= 0) return;
    const b = lights[i + 1] ?? l,
      a = lights[i - 1] ?? l,
      // Off the wire, now to one side and now to the other.
      turn = Math.atan2(b.y - a.y, b.x - a.x) + (l.lean ?? 0);
    g.globalAlpha = 1;
    putAt(g, l.pic ?? bulb, l.x, l.y, {
      a: turn,
      sx: l.size * lerp(0.3, 1, l.big),
      o: l.o * l.big,
    });
  });
  g.globalAlpha = 1;
}

const COUNT = 92;
function carry(o) {
  const { card, number, finals, scene, ms, delay = 0 } = o,
    rv = finals[0]?.rv,
    nb = number.getBoundingClientRect(),
    sb = scene.getBoundingClientRect(),
    q = nb.width / number.offsetWidth || 1,
    qs = sb.width / scene.offsetWidth || 1,
    em = parseFloat(getComputedStyle(number).fontSize);
  if (!liftFigures(o)) travel(o, { peak: 1.12 });
  // Its canvas is the stage, seen from the number.
  const f = field(card, number, {
    pad: rv
      ? {
          l: (nb.left - sb.left) / q / em,
          r: (sb.right - nb.right) / q / em,
          t: (nb.top - sb.top) / q / em,
          b: (sb.bottom - nb.bottom) / q / em,
        }
      : 1,
  });
  if (rv) rv.taken = true;
  const lights = makeLights(f),
    n = lights.length,
    rx = f.w * RX,
    // Not past the top or the foot of a low stage.
    ry = Math.min(
      f.h * RY,
      rv
        ? (Math.min(nb.top - sb.top, sb.bottom - nb.bottom) / q + f.h / 2) /
            1.28
        : 1e9,
    );
  let last = null;
  lights.forEach((l, i) => {
    const from = rv?.lights[Math.floor((i / n) * rv.lights.length)];
    l.from = from
      ? [
          (sb.left + from.x * qs - nb.left - nb.width / 2) / q / rx,
          (sb.top + from.y * qs - nb.top - nb.height / 2) / q / ry,
        ]
      : [Math.cos(i) * 0.2, Math.sin(i) * 0.2];
    l.r0 = Math.hypot(...l.from);
    // The turns run on from one light to the next, or the string would knot.
    let a = Math.atan2(l.from[1], l.from[0]);
    if (last !== null) a += Math.round((last - a) / TAU) * TAU;
    l.a0 = last = a;
    l.under = !!from && rv.under(from);
    l.s0 = from ? (rv.H * 0.036 * from.s * qs) / q : 0;
  });
  // By as few turns as will do, all the same way.
  const shift =
    Math.round((lights[n >> 1].a0 - inRing(f, n >> 1, n, ms).a) / TAU) * TAU;
  const look = {
    bulb: paintBulb(em * 0.15, f.k, WARM),
    glow: rv?.bloom ?? paintGlow(em * 0.2, "255,232,190", 1),
    rays: rv?.bulb ?? paintGlow(10, "255,250,236", 2),
  };
  const rig = (f.cv.rig = { f, lights, look, t: 0, done: false });
  // On until the colour step takes over.
  frames(f.cv, delay + ms + 1500, (t0, dt) => {
    if (rig.done) return;
    const t = Math.max(0, t0 - delay);
    rig.t = t;
    f.wipe();
    lights.forEach((l, i) => {
      const e = easeInOut(
          span(t, ms * 0.3 * (i / n), ms * (0.62 + 0.3 * (i / n))),
        ),
        to = inRing(f, i, n, t),
        a = lerp(l.a0, to.a + shift, e),
        r = lerp(l.r0, to.r, e) + 0.16 * Math.sin(Math.PI * e);
      l.x = Math.cos(a) * rx * r;
      l.y = Math.sin(a) * ry * r;
      l.big = smooth(e);
      l.s = lerp(l.s0, em * 0.12, e);
      l.o = l.under ? smooth(span(e, 0.02, 0.2)) : rv ? 1 : e;
      l.hot = 0.75 + 0.25 * Math.sin(t / 120 + i * 1.9);
    });
    drawString(f, lights, { ...look, wire: [smooth(span(t, 60, ms * 0.5))] });
  });
}
const makeLights = () =>
  Array.from({ length: COUNT }, (_, i) => ({
    x: 0,
    y: 0,
    s: 0,
    big: 0,
    hot: 1,
    o: 1,
    size: rnd(0.8, 1.15),
    lean: (i % 2 ? Math.PI : 0) + rnd(-0.5, 0.5),
  }));

// The tree goes dark without its lights and sinks away.
const exit = (scene, ms) =>
  scene.animate(
    [
      { opacity: 1, transform: "none" },
      { opacity: 1, transform: "none", offset: 0.26, easing: "ease-in" },
      { opacity: 0, transform: "translateY(7%) scale(.95)" },
    ],
    { duration: ms * 0.88, fill: "forwards" },
  );

const WIND = 430, // the string draws in to the card
  LIGHT = 620, // the light runs along it
  GLOW = 230; // one bulb's light spreads
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas")].find((c) => c.rig),
    rig = old?.rig;
  if (rig) rig.done = true;
  const f = rig?.f ?? field(card, number, { pad: 1 }),
    { g, w, h, em, corner, k } = f,
    lights = rig?.lights ?? makeLights(f),
    n = lights.length;
  if (!rig)
    lights.forEach((l, i) => {
      const p = inRing(f, i, n, 0);
      l.x = Math.cos(p.a) * w * RX * p.r;
      l.y = Math.sin(p.a) * h * RY * p.r;
      l.big = 1;
      l.s = em * 0.12;
    });
  const rgb = rgbOf(band),
    lit = paintBulb(em * 0.15, k, [tone(band, 0.82), tone(band, 0.3), band]),
    halo = paintGlow(em * 0.3, rgb, 1),
    spot = pic(em * 0.94, em * 0.94, em * 0.47, em * 0.47, k, (q) => {
      q.fillStyle = rad(q, 0, 0, 0, 0, 0, em * 0.47, [
        [0, `rgba(${rgb},1)`],
        [0.45, `rgba(${rgb},.92)`],
        [1, `rgba(${rgb},0)`],
      ]);
      q.fillRect(-em, -em, em * 2, em * 2);
    }),
    shine = pic(em * 0.8, em * 0.8, em * 0.4, em * 0.4, k, (q) => {
      q.fillStyle = rad(q, 0, 0, 0, 0, 0, em * 0.4, [
        [0, tone(band, 0.7, 0.8)],
        [0.35, tone(band, 0.4, 0.35)],
        [1, tone(band, 0.3, 0)],
      ]);
      q.fillRect(-em, -em, em * 2, em * 2);
    }),
    look = rig?.look ?? {
      bulb: paintBulb(em * 0.15, k, WARM),
      glow: paintGlow(em * 0.2, "255,232,190", 1),
      rays: paintGlow(10, "255,250,236", 2),
    };

  // Its way round the card: from the edge inwards, turn by turn, starting beside the string.
  const edge = (u, inset) => {
    const a = w / 2 - inset,
      b = Math.max(em * 0.04, h / 2 - inset),
      r = clamp(corner - inset, em * 0.03, b),
      sides = [2 * (a - r), 2 * (b - r)],
      arc = (Math.PI / 2) * r,
      round = 2 * (sides[0] + sides[1]) + 4 * arc;
    let d = (u - Math.floor(u)) * round;
    for (let j = 0; j < 4; j++) {
      const long = sides[j % 2],
        half = [a, b][j % 2],
        far = [b, a][j % 2],
        [c, s] = [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ][j];
      // Along one side, then round the corner after it.
      const place = (x, y) => [x * c - y * s, x * s + y * c];
      if (d < long) return place(-half + r + d, -far);
      d -= long;
      if (d < arc) {
        const q = d / r;
        return place(half - r + Math.sin(q) * r, -far + r - Math.cos(q) * r);
      }
      d -= arc;
    }
    return [-w / 2 + corner, -h / 2 + inset];
  };
  const a0 = Math.atan2(lights[0].y, lights[0].x);
  let u0 = 0,
    best = 9;
  for (let i = 0; i < 60; i++) {
    const [x, y] = edge(i / 60, 0),
      d = Math.abs(Math.sin((Math.atan2(y, x) - a0) / 2));
    if (d < best) [best, u0] = [d, i / 60];
  }
  const way = Array.from({ length: 400 }, (_, i) => {
      const u = (i / 399) * TURNS;
      return edge(u0 + u, -em * 0.045 + Math.max(0, u - 0.62) * em * 0.33);
    }),
    long = [0];
  for (let i = 1; i < way.length; i++)
    long.push(
      long[i - 1] +
        Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]),
    );
  let j = 0;
  lights.forEach((l, i) => {
    while (j < 399 && long[j] < (i / (n - 1)) * long[399]) j++;
    l.p0 = [l.x, l.y, l.big, l.s];
    l.to = way[j].map((v) => v + rnd(-1, 1) * em * 0.018);
    l.rim = long[j] < long[Math.round(399 / TURNS)];
    l.at = 130 + (LIGHT * i) / n;
  });

  const full = 130 + LIGHT + GLOW * 0.6,
    end = full + 330;
  const shown = new Promise((r) => setTimeout(r, full)).then(() =>
    settle(layer, 180),
  );
  await frames(f.cv, end, (t) => {
    f.wipe();
    const gone = 1 - smooth(span(t, full + 60, end));
    lights.forEach((l, i) => {
      const q = easeInOut(
          span(t, (i / n) * WIND * 0.35, WIND * (0.65 + 0.35 * (i / n))),
        ),
        on = span(t, l.at, l.at + 90);
      l.x = lerp(l.p0[0], l.to[0], q);
      l.y = lerp(l.p0[1], l.to[1], q);
      l.big = lerp(l.p0[2], 1, q);
      l.s = lerp(l.p0[3], em * 0.12, q);
      l.on = on;
      l.pic = on > 0.5 ? lit : null;
      l.hot = (1 - on) * 0.9;
      // Those behind the number melt into the light they gave.
      l.o =
        (rig ? 1 : span(t, 0, 160)) *
        (l.rim ? gone : 1 - smooth(span(t, l.at + 120, l.at + 300)));
    });
    // The light of the bulbs, held in by the shape of the card.
    g.save();
    if (t > full - 160) {
      cardPath(g, w, h, corner);
      g.shadowColor = `rgba(6,31,26,${0.4 * span(t, full - 160, full)})`;
      g.shadowBlur = em * 0.16 * k;
      g.shadowOffsetY = em * 0.06 * k;
      g.globalAlpha = smooth(span(t, full - 160, full - 10));
      g.fillStyle = band;
      g.fill();
      g.globalAlpha = 1;
      g.shadowColor = "transparent";
    }
    cardPath(g, w, h, corner);
    g.clip();
    for (const l of lights) {
      const s = easeOut(span(t, l.at, l.at + GLOW));
      if (s > 0) putAt(g, spot, l.x, l.y, { sx: 0.35 + 0.65 * s, o: s * 1.4 });
    }
    for (const l of lights) {
      const s = span(t, l.at, l.at + GLOW * 1.5);
      if (s > 0 && s < 1)
        putAt(g, shine, l.x, l.y, {
          sx: 0.5 + 0.6 * s,
          o: Math.sin(Math.PI * s),
        });
    }
    g.restore();
    // And what falls outside it.
    g.save();
    cardPath(g, w, h, corner);
    g.rect(-w * 2, -h * 3, w * 4, h * 6);
    g.clip("evenodd");
    g.globalCompositeOperation = "lighter";
    for (const l of lights)
      if (l.rim && l.on > 0)
        putAt(g, halo, l.x, l.y, { o: 0.42 * l.on * gone });
    g.restore();
    const seen = rig ? 1 : span(t, 0, 160);
    drawString(f, lights, {
      ...look,
      wire: [gone * seen, seen * (1 - span(t, LIGHT * 0.55, LIGHT * 1.05))],
    });
  });
  f.cv.remove();
  await shown;
}

/* ---------- the celebration ---------- */

/** A swag of fir between two nails, w wide and d deep, with its bulbs' places on it. */
function paintSwag(w, d, k) {
  const at = (u) => [(u - 0.5) * w, d * (1 - (2 * u - 1) ** 2)],
    thick = d * 0.55,
    p = pic(w * 1.1, d + thick * 2.4, w * 0.55, thick * 1.1, k, (g) => {
      const boughs = [0, 1].map(() => paintBough(thick * 1.5, k)),
        n = Math.round(w / (thick * 0.2));
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          [x, y] = at(u),
          [x1, y1] = at(u + 0.01),
          a = Math.atan2(y1 - y, x1 - x) + (i % 2 ? 0 : Math.PI);
        putAt(g, boughs[i % 2], x, y, {
          a: a + rnd(-0.55, 0.55),
          sx: rnd(0.6, 0.85),
          sy: rnd(0.45, 0.65),
        });
      }
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = lin(g, 0, 0, 0, d + thick, [
        [0, "rgba(4,20,15,.1)"],
        [1, "rgba(4,20,15,.45)"],
      ]);
      g.fillRect(-w, -d, w * 2, d * 4);
      g.globalCompositeOperation = "source-over";
    });
  return { p, at, thick };
}
/** A glass ball on its thread, hanging from 0, 0. */
const paintBall = (r, tint, long, k) =>
  pic(r * 2.6, long + r * 2.6, r * 1.3, 0, k, (g) => {
    g.strokeStyle = "#cdb583aa";
    g.lineWidth = Math.max(0.8, r * 0.035);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, long - r * 0.35);
    g.stroke();
    g.translate(0, long + r);
    glassBall(g, r, tint);
    // A band round its middle, and the window in the glass.
    g.save();
    disc(g, 0, 0, r * 0.99);
    g.clip();
    for (const [y, lw, c] of [
      [0.02, 0.2, "rgba(240,226,188,.2)"],
      [-0.1, 0.03, "rgba(240,226,188,.75)"],
      [0.14, 0.03, "rgba(240,226,188,.75)"],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = r * lw;
      g.beginPath();
      g.ellipse(0, y * r, r * 1.02, r * 0.24, 0, 0, Math.PI);
      g.stroke();
    }
    g.restore();
    g.fillStyle = "rgba(255,255,255,.75)";
    disc(g, -r * 0.42, -r * 0.48, r * 0.2, r * 0.12, -0.75);
    g.fill();
    brassCap(g, r);
  });

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    tints = [
      ...bands.map((b) => [tone(b, 0.7), tone(b, 0.05), tone(b, -0.5)]),
      TINTS.pearl,
      TINTS.blue,
      TINTS.brass,
      TINTS.sage,
    ],
    lampOf = (c) => paintBulb(H * 0.026, k, c),
    lamps = [
      lampOf(WARM),
      ...bands.map((b) => lampOf([tone(b, 0.85), tone(b, 0.35), b])),
    ],
    glows = [
      paintGlow(H * 0.05, "255,226,176", 1),
      ...bands.map((b) => paintGlow(H * 0.05, rgbOf(b), 1)),
    ],
    swag = paintSwag(W * 0.37, H * 0.13, k);
  // Three swags along the top, the middle one behind the others.
  const swags = [0.5, 0.16, 0.84].map((x, i) => ({
    x: x * W,
    y: -H * (i ? 0.015 : 0.03),
    t0: i * 90,
    ph: i * 2,
    bulbs: Array.from({ length: 11 }, (_, j) => ({
      u: (j + 0.6) / 11.2,
      dy: rnd(-0.1, 0.45),
      a: Math.PI + rnd(-0.6, 0.6),
      c: j % lamps.length,
      ph: rnd(0, TAU),
    })),
  }));
  // Strings of lights let down across the stage, one low on each side of the cards.
  const strings = [
    [-0.05, 0.2, 1.05, 0.42, 0.3],
    [-0.05, 0.6, 1.05, 0.3, 0.42],
  ].map(([x0, y0, x1, y1, sag], i) => ({
    p: [x0 * W, y0 * H, x1 * W, y1 * H, sag * H],
    t0: 120 + i * 130,
    ph: i * 1.7,
    bulbs: Array.from({ length: 26 }, (_, j) => ({
      u: (j + 0.5) / 26,
      a: Math.PI + rnd(-0.5, 0.5),
      c: j % lamps.length,
      ph: rnd(0, TAU),
    })),
  }));
  const spots = [
    [0.05, 0.3, 0.036],
    [0.12, 0.62, 0.05],
    [0.2, 0.36, 0.042],
    [0.275, 0.84, 0.036],
    [0.345, 0.17, 0.03],
    [0.44, 0.74, 0.034],
    [0.56, 0.15, 0.028],
    [0.6, 0.8, 0.042],
    [0.67, 0.2, 0.034],
    [0.735, 0.78, 0.034],
    [0.8, 0.4, 0.044],
    [0.885, 0.66, 0.05],
    [0.955, 0.34, 0.036],
  ];
  const balls = spots.map(([x, y, r], i) => ({
    p: paintBall(r * H, tints[i % tints.length], y * H, k),
    x: x * W,
    long: y * H,
    t0: 40 + ((i * 5) % 13) * 32,
    ph: rnd(0, TAU),
    way: i % 2 ? 1 : -1,
  }));
  const needles = Array.from({ length: 60 }, () => ({
    x: rnd(0, W),
    y: -rnd(0.02, 0.5) * H,
    v: rnd(0.35, 0.75) * H,
    ph: rnd(0, TAU),
    s: rnd(0.006, 0.011) * H,
    gold: Math.random() < 0.45,
  }));
  const lamp = (b, x, y, a, t, s = 1) => {
    const on = 0.35 + 0.65 * smooth(0.5 + 0.5 * Math.sin(t / 150 + b.ph)),
      r = H * 0.05 * s * (0.8 + 0.4 * on);
    g.globalCompositeOperation = "lighter";
    const was = g.globalAlpha;
    g.globalAlpha = was * 0.6 * on;
    const gl = glows[b.c];
    g.drawImage(gl.cv, x - r, y - r, r * 2, r * 2);
    g.globalAlpha = was;
    g.globalCompositeOperation = "source-over";
    putAt(g, lamps[b.c], x, y, { a, sx: s, o: 0.55 + 0.45 * on });
  };
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    // At the end it is all drawn up again.
    const up = -H * 0.24 * (1 - smooth(out)),
      seen = Math.min(1, out * 1.6);
    g.globalAlpha = seen;
    for (const s of strings) {
      const q = easeBack(span(t, s.t0, s.t0 + 620)),
        [x0, y0, x1, y1, sag] = s.p,
        rise = (1 - q) * -H * 0.95 + up * 1.4,
        swing = Math.sin(t / 330 + s.ph) * H * 0.014,
        at = (u) => [
          lerp(x0, x1, u) + swing * Math.sin(Math.PI * u),
          lerp(y0, y1, u) + sag * 4 * u * (1 - u) * (0.9 + 0.1 * q) + rise,
        ];
      if (q <= 0) continue;
      g.strokeStyle = "#0b2a20";
      g.lineWidth = H * 0.0036;
      g.beginPath();
      for (let i = 0; i <= 40; i++) g.lineTo(...at(i / 40));
      g.stroke();
      for (const b of s.bulbs) {
        const [x, y] = at(b.u);
        lamp(b, x, y, b.a + swing / (H * 0.05), t, 1);
      }
    }
    for (const b of balls) {
      const q = bounceIn(span(t, b.t0, b.t0 + 640)),
        a =
          b.way *
          0.16 *
          Math.sin((t - b.t0) / (170 + b.long * 0.16) + 0.4) *
          Math.exp(-Math.max(0, t - b.t0) / 1700);
      putAt(g, b.p, b.x, (q - 1) * (b.long + H * 0.2) + up * 1.6, { a });
    }
    for (const s of swags) {
      const q = easeBack(span(t, s.t0, s.t0 + 460)),
        y = s.y + (q - 1) * H * 0.3 + up,
        a = Math.sin(t / 380 + s.ph) * 0.012;
      g.save();
      g.translate(s.x, y);
      g.rotate(a);
      put(g, swag.p, 0, 0);
      for (const b of s.bulbs) {
        const [x, yy] = swag.at(b.u);
        lamp(b, x, yy + b.dy * swag.thick, b.a, t, 1.1);
      }
      g.restore();
    }
    // Needles and bits of gold shaken down.
    for (const p of needles) {
      p.y += p.v * sec;
      const x = p.x + Math.sin(t / 260 + p.ph) * H * 0.02,
        turn = t / 300 + p.ph;
      g.globalAlpha =
        seen * (p.gold ? 0.5 + 0.5 * Math.abs(Math.cos(turn * 2)) : 0.85);
      g.strokeStyle = p.gold ? "#f1d79a" : "#5f9278";
      g.lineWidth = p.s * (p.gold ? 0.42 : 0.2);
      g.beginPath();
      g.moveTo(x, p.y);
      g.lineTo(
        x + Math.cos(turn) * p.s * (p.gold ? 0.5 : 1.4),
        p.y + Math.sin(turn) * p.s * (p.gold ? 0.5 : 1.4),
      );
      g.stroke();
    }
  });
}
/** Drops to the end of its thread and springs on it. */
const bounceIn = (q) =>
  q <= 0
    ? 0
    : q < 0.5
      ? (q / 0.5) ** 2
      : 1 + 0.07 * Math.sin((q - 0.5) * TAU * 2) * (1 - q) * 2;

export const reveal = { carry, exit, color, cheer, gap: 0 };
