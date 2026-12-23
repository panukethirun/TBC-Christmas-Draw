// After the maths paper: the torn-out answer flies to the centre while the sheets drop off
// their clip, and is stuck on a card of squared paper. For the colour a fat highlighter in the
// band colour goes over it, line by line, until the ink has soaked the whole card. The
// celebration is a teacher's praise all over the stage: gold stars, ticks and "A+".
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { hexOf, paintFigures } from "./jarReveal.js";
import {
  box,
  disc,
  INK,
  lerp,
  lin,
  pic,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";
import { paper } from "./paperArt.js";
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

/** The card of squared paper the slip is stuck on, in the shape of the finished card. */
const paintBase = ({ w, h, em, corner, k }) =>
  pic(w, h, w / 2, h / 2, k, (g) => {
    cardPath(g, w, h, corner);
    paper(g, -w / 2, -h / 2, w, h, "#fdf9ee", "#eee3c9");
    g.clip();
    g.strokeStyle = "#7f9fa840";
    g.lineWidth = Math.max(1, em * 0.005);
    const step = em * 0.133;
    g.beginPath();
    for (let x = -Math.floor(w / 2 / step) * step; x < w / 2; x += step) {
      g.moveTo(x, -h / 2);
      g.lineTo(x, h / 2);
    }
    for (let y = -Math.floor(h / 2 / step) * step; y < h / 2; y += step) {
      g.moveTo(-w / 2, y);
      g.lineTo(w / 2, y);
    }
    g.stroke();
    cardPath(g, w, h, corner, -em * 0.012);
    g.strokeStyle = "#b9a67a66";
    g.lineWidth = em * 0.024;
    g.stroke();
  });
const paintShade = ({ w, h, em, corner }) =>
  pic(w + em, h + em, w / 2 + em / 2, h / 2 + em / 2, 0.5, (g) => {
    g.filter = `blur(${em * 0.05}px)`;
    g.fillStyle = "rgba(4,20,15,.6)";
    cardPath(g, w, h, corner);
    g.fill();
  });

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  if (!rv?.slip) return void travel(o);
  travel(o, { peak: 1.12, up: 0.14, turn: 3, at: 0.58 });
  rv.gone = true;
  const f = field(card, number, { pad: 1.2 }),
    { g, em, w, h } = f,
    z = (f.em / rv.fs) * rv.Z,
    u = (rv.u * f.em) / rv.fs,
    base = paintBase(f),
    shade = paintShade(f),
    // It has to lie inside the card.
    fit = Math.min(
      1,
      (w * 0.96) / (rv.rx * 2 * z),
      (h * 0.95) / (rv.ry * 2 * z),
    );
  const step = (t) => {
    f.wipe();
    const come = span(t, ms * 0.2, ms * 0.72),
      q = easeOut(come),
      // The slip bends in the air, then is pressed down on the card.
      down = smooth(span(t, ms * 0.6, ms * 0.8)),
      press = Math.sin(Math.PI * span(t, ms * 0.74, ms * 0.92)),
      size = z * lerp(1, fit, down),
      flutter =
        Math.sin(t / 58) * 0.035 * Math.sin(Math.PI * span(t, 0, ms * 0.7));
    if (come > 0) {
      const y = (1 - q) * em * 2.1,
        a = (1 - q) * -0.42,
        s = lerp(0.7, 1, q) * (1 - 0.02 * press);
      g.save();
      g.globalAlpha = span(come, 0, 0.15);
      putAt(g, shade, 0, y + em * 0.05, { a, sx: s });
      putAt(g, base, 0, y, { a, sx: s });
      g.restore();
    }
    putAt(g, rv.slipShade, u * lerp(2.4, 0.5, down), u * lerp(3.4, 0.7, down), {
      sx: size * lerp(1.02, 0.97, down),
      o: 0.9,
    });
    putAt(g, rv.slip, 0, 0, {
      a: flutter,
      sx: size * (1 + flutter * 0.6),
      sy: size * (1 - Math.abs(flutter)),
    });
  };
  f.cv.rig = {};
  step(0);
  frames(f.cv, ms, step);
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
    duration: ms * 0.9,
    fill: "forwards",
  });

/* ---------- the highlighter ---------- */

/** The pen, its tip at 0, 0 and standing up from it: b across. */
const paintPen = (b, k, band) =>
  pic(b * 2, b * 6.6, b, b * 6.4, k, (g) => {
    const r = b / 2,
      round = (c) =>
        lin(g, -r, 0, r, 0, [
          [0, hexOf(tone(c, -0.35))],
          [0.18, hexOf(tone(c, 0.1))],
          [0.32, hexOf(tone(c, 0.7))],
          [0.5, c],
          [1, hexOf(tone(c, -0.42))],
        ]);
    // The chisel tip, wet with ink.
    poly(g, [
      [-r * 0.44, -b * 0.62],
      [-r * 0.44, -b * 0.2],
      [r * 0.36, b * 0.06],
      [r * 0.44, -b * 0.62],
    ]);
    g.fillStyle = lin(g, -r * 0.4, 0, r * 0.4, 0, [
      [0, hexOf(tone(band, 0.2))],
      [1, hexOf(tone(band, -0.3))],
    ]);
    g.fill();
    // Its dark collar, the barrel and the end plug.
    poly(g, [
      [-r * 0.5, -b * 0.55],
      [r * 0.5, -b * 0.55],
      [r * 0.92, -b * 1.35],
      [-r * 0.92, -b * 1.35],
    ]);
    g.fillStyle = round("#2f5a4b");
    g.fill();
    box(g, -r, -b * 5.7, b, b * 4.4, b * 0.1);
    g.fillStyle = round("#efe6cf");
    g.fill();
    g.fillStyle = round(band);
    g.fillRect(-r, -b * 4.75, b, b * 2.5);
    g.fillStyle = "rgba(255,246,226,.9)";
    g.save();
    g.translate(b * 0.06, -b * 3.5);
    g.rotate(-TAU / 4);
    g.font = `800 ${b * 0.42}px Manrope, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("★ A+ ★", 0, 0);
    g.restore();
    box(g, -r * 0.86, -b * 6.2, b * 0.86, b * 0.56, b * 0.18);
    g.fillStyle = round("#2f5a4b");
    g.fill();
    g.fillStyle = "rgba(255,255,255,.4)";
    box(g, -r * 0.56, -b * 5.6, b * 0.1, b * 4.2, b * 0.05);
    g.fill();
  });

const LINES = 5,
  COME = 130, // the pen is there
  LINE = 142, // one line
  TURN = 34, // and down to the next
  SOAK = 130;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig),
    f = field(card, number, { pad: { l: 1.3, r: 2.2, t: 1.7, b: 1 } }),
    { g, w, h, em, corner, k } = f;
  // Over the number, under the finished card.
  f.cv.style.zIndex = 0;
  let base = null;
  if (!old)
    base = [paintShade(f), paintBase(f), paintFigures(number, k, INK, false)];
  const figures = paintFigures(number, k),
    pen = paintPen(em * 0.27, k, band),
    penShade = pic(em * 0.6, em * 1.9, em * 0.3, em * 1.8, 0.5, (q) => {
      q.filter = `blur(${em * 0.014}px)`;
      q.globalAlpha = 0.32;
      put(q, pen, 0, 0);
      q.globalAlpha = 1;
      q.globalCompositeOperation = "source-in";
      q.fillStyle = "rgba(38,24,6,.9)";
      q.fillRect(-em, -em * 2, em * 2, em * 3);
    }),
    pitch = h / LINES,
    tall = pitch * 1.24;
  // Each line is painted whole and shown as far as the pen has come.
  const lines = Array.from({ length: LINES }, (_, i) => {
    const y = -h / 2 + pitch * (i + 0.5),
      way = i % 2 ? -1 : 1,
      from = way * -(w / 2 - em * rnd(0.02, 0.07)),
      to = way * (w / 2 - em * rnd(0.015, 0.06)),
      art = pic(w, tall * 1.2, w / 2, tall * 0.6, k, (q) => {
        const N = 40,
          rough = (d) =>
            Array.from({ length: N + 1 }, (_, j) => [
              -w / 2 + (j / N) * w,
              d * (tall / 2 + rnd(-0.006, 0.006) * em),
            ]);
        poly(q, [...rough(-1), ...rough(1).reverse()]);
        q.fillStyle = band;
        q.fill();
        q.clip();
        // Dry streaks of the felt, and more ink along both edges.
        q.lineCap = "round";
        for (let j = 0; j < 34; j++) {
          const sy = rnd(-0.48, 0.48) * tall,
            sx = rnd(-0.5, 0.3) * w,
            l = rnd(0.15, 0.6) * w;
          q.strokeStyle = tone(band, j % 3 ? 0.5 : -0.25, rnd(0.05, 0.17));
          q.lineWidth = em * rnd(0.004, 0.018);
          q.beginPath();
          q.moveTo(sx, sy);
          q.lineTo(sx + l, sy + rnd(-0.01, 0.01) * em);
          q.stroke();
        }
        for (const d of [-1, 1]) {
          q.fillStyle = lin(q, 0, (d * tall) / 2, 0, d * tall * 0.36, [
            [0, tone(band, -0.32, 0.3)],
            [1, tone(band, -0.32, 0)],
          ]);
          q.fillRect(-w / 2, -tall, w, tall * 2);
        }
      });
    return { y, way, from, to, art, t: COME + i * (LINE + TURN) };
  });
  const END = lines.at(-1).t + LINE,
    slant = em * 0.05;
  /** Where the pen's tip is, and how high it is held. */
  const tip = (t) => {
    const i = clamp(Math.floor((t - COME) / (LINE + TURN)), 0, LINES - 1),
      l = lines[i],
      q = span(t, l.t, l.t + LINE),
      next = lines[i + 1],
      over = next ? easeInOut(span(t, l.t + LINE, next.t)) : 0,
      x = lerp(
        l.from,
        l.to,
        0.5 -
          0.5 *
            Math.cos(Math.PI * q) *
            (0.4 + 0.6 * Math.abs(Math.cos(Math.PI * q))),
      );
    return {
      i,
      x: next ? lerp(x, next.from, over) : x,
      y: lerp(l.y, next?.y ?? l.y, over) + Math.sin(t / 19) * em * 0.006,
      up: Math.sin(Math.PI * over) * 0.25,
    };
  };
  const settled = new Promise((r) => setTimeout(r, END + SOAK)).then(() =>
    settle(layer, 170),
  );
  const area = (l, x) => {
    const a = l.from - l.way * em * 0.02,
      t0 = l.y - tall / 2,
      t1 = l.y + tall / 2;
    g.moveTo(a, t0);
    g.lineTo(x + slant, t0);
    g.lineTo(x - slant, t1);
    g.lineTo(a, t1);
    g.closePath();
  };
  await Promise.race([
    frames(f.cv, END + SOAK + 200, (t) => {
      f.wipe();
      if (base) {
        g.globalAlpha = span(t, 0, 110);
        put(g, base[0], 0, em * 0.05);
        put(g, base[1], 0, 0);
        put(g, base[2], 0, 0);
        g.globalAlpha = 1;
      }
      if (old && t > END + SOAK) old.style.opacity = 0;
      const at = tip(t),
        soak = smooth(span(t, END - 40, END + SOAK));
      if (t > COME) {
        g.save();
        cardPath(g, w, h, corner);
        g.clip();
        const drawn = lines.slice(0, at.i + 1);
        for (const l of drawn) {
          const x = t >= l.t + LINE ? l.to : at.x;
          g.save();
          g.beginPath();
          area(l, x);
          g.clip();
          // The ruling and the pencil ring still show through it.
          g.globalAlpha = 0.84;
          put(g, l.art, 0, l.y);
          g.restore();
        }
        if (soak) {
          g.globalAlpha = soak;
          cardPath(g, w, h, corner);
          g.fillStyle = band;
          g.fill();
          g.globalAlpha = 1;
        } else {
          g.beginPath();
          drawn.forEach((l) => area(l, t >= l.t + LINE ? l.to : at.x));
          g.clip("nonzero");
        }
        // Where it has passed, the figures are left clean.
        put(g, figures, 0, 0);
        g.restore();
      }
      const come = easeOut(span(t, 0, COME)),
        go = span(t, END + 20, END + 280) ** 2,
        off = 1 - come + go * 1.6,
        lift = at.up + off;
      if (go >= 1) return;
      const x = at.x + off * em * 1.7,
        y = at.y - off * em * 1.1,
        // It leans the way it is pulled.
        a = 0.62 + lines[at.i].way * 0.1 * (1 - lift) + off * 0.3,
        o = Math.min(1, come * 2) * (1 - span(go, 0.5, 1));
      putAt(
        g,
        penShade,
        x + em * (0.05 + lift * 0.3),
        y + em * (0.05 + lift * 0.35),
        {
          a: a + 0.12,
          o,
        },
      );
      putAt(g, pen, x, y, { a, o });
    }),
    settled,
  ]);
  await settled;
  old?.remove();
  f.cv.remove();
}

/* ---------- the celebration ---------- */

const starPath = (g, r, dent = 0.5) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -TAU / 4 + (i / 10) * TAU,
      d = i % 2 ? r * dent : r;
    g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  g.closePath();
};
/** A foil star with a paper edge, s in radius. */
const paintStar = (s, k, [hi, mid, low], face) =>
  pic(s * 2.6, s * 2.6, s * 1.3, s * 1.3, k, (g) => {
    g.lineJoin = "round";
    starPath(g, s * 0.86, 0.54);
    g.save();
    g.shadowColor = "rgba(2,16,12,.5)";
    g.shadowBlur = s * 0.16 * k;
    g.shadowOffsetY = s * 0.09 * k;
    g.strokeStyle = g.fillStyle = "#fffaf0";
    g.lineWidth = s * 0.34;
    g.stroke();
    g.restore();
    g.fill();
    g.strokeStyle = g.fillStyle = lin(g, -s, -s, s, s, [
      [0, low],
      [0.24, mid],
      [0.42, hi],
      [0.52, mid],
      [0.72, low],
      [0.86, mid],
      [1, low],
    ]);
    g.lineWidth = s * 0.16;
    g.stroke();
    g.fill();
    // Creases of the foil from the middle to every point.
    for (let i = 0; i < 10; i++) {
      const a = -TAU / 4 + (i / 10) * TAU,
        b = a + TAU / 10,
        d = (q) => (q % 2 ? s * 0.48 : s * 0.9);
      poly(g, [
        [0, 0],
        [Math.cos(a) * d(i), Math.sin(a) * d(i)],
        [Math.cos(b) * d(i + 1), Math.sin(b) * d(i + 1)],
      ]);
      g.fillStyle = i % 2 ? "rgba(255,255,255,.2)" : "rgba(70,40,4,.13)";
      g.fill();
    }
    if (!face) return;
    g.fillStyle = g.strokeStyle = "#3a2812";
    for (const d of [-1, 1]) {
      disc(g, d * s * 0.17, -s * 0.05, s * 0.05, s * 0.075);
      g.fill();
    }
    g.lineWidth = s * 0.05;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, s * 0.07, s * 0.15, 0.25, Math.PI - 0.25);
    g.stroke();
  });
/** A round rubber-stamped mark: words inside a double ring, worn. */
const paintMark = (s, k, text, ink, small) =>
  pic(s * 2.2, s * 2.2, s * 1.1, s * 1.1, k, (g) => {
    g.strokeStyle = g.fillStyle = ink;
    for (const [r, w] of [
      [1, 0.075],
      [0.86, 0.03],
    ]) {
      g.lineWidth = s * w;
      g.beginPath();
      g.arc(0, 0, s * r, 0, TAU);
      g.stroke();
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 ${s * (small ? 0.42 : 0.86)}px Manrope, "Noto Sans Thai", sans-serif`;
    g.fillText(text, 0, s * 0.04);
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = rnd(0.3, 0.9);
      disc(
        g,
        rnd(-s, s),
        rnd(-s, s),
        s * rnd(0.008, 0.035),
        s * rnd(0.008, 0.02),
        rnd(0, 3),
      );
      g.fill();
    }
  });
/** A crayon tick, drawn as far as q. */
function tick(g, s, q, c) {
  const pts = [
      [-0.62, 0.02],
      [-0.2, 0.52],
      [0.78, -0.72],
    ],
    a = span(q, 0, 0.34),
    b = span(q, 0.34, 1);
  g.strokeStyle = c;
  g.lineCap = g.lineJoin = "round";
  for (const [d, w, o] of [
    [0, 0.2, 1],
    [0.045, 0.05, 0.5],
    [-0.06, 0.04, 0.4],
  ]) {
    g.globalAlpha *= o;
    g.lineWidth = s * w;
    g.beginPath();
    g.moveTo(pts[0][0] * s, (pts[0][1] + d) * s);
    g.lineTo(
      lerp(pts[0][0], pts[1][0], a) * s,
      (lerp(pts[0][1], pts[1][1], a) + d) * s,
    );
    if (b)
      g.quadraticCurveTo(
        lerp(pts[1][0], 0.1, b) * s,
        (lerp(pts[1][1], 0.02, b) + d) * s,
        lerp(pts[1][0], pts[2][0], b) * s,
        (lerp(pts[1][1], pts[2][1], b) + d) * s,
      );
    g.stroke();
    g.globalAlpha /= o;
  }
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    s = H * 0.062,
    gold = ["#fff3c4", "#d9b25a", "#8f6a22"],
    foils = [
      gold,
      gold,
      ["#ffffff", "#c9d4d2", "#75878a"],
      ...bands.map((b) => [hexOf(tone(b, 0.7)), b, hexOf(tone(b, -0.35))]),
    ],
    stars = foils.flatMap((c) => [
      paintStar(s, k, c),
      paintStar(s, k, c, true),
    ]),
    pale = bands.map((b) => hexOf(tone(b, 0.3))),
    marks = [
      paintMark(s * 1.12, k, "A+", "#f4ecd6"),
      paintMark(s * 1.12, k, "A+", pale[0]),
      paintMark(s * 1.12, k, "เก่งมาก", "#e6cf97", true),
      paintMark(s * 1.12, k, "A+", "#a9cdb9"),
    ],
    glow = pic(s * 3, s * 3, s * 1.5, s * 1.5, 1, (q) => {
      q.fillStyle = rad(q, 0, 0, s * 0.3, 0, 0, s * 1.5, [
        [0, "rgba(255,244,214,.5)"],
        [1, "rgba(255,244,214,0)"],
      ]);
      q.fillRect(-s * 2, -s * 2, s * 4, s * 4);
    });
  // Places all over the stage, a little out of line, none under a card.
  const step = s * 2.2,
    nx = Math.floor(W / step),
    ny = Math.floor(H / step),
    places = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x =
          ((i + 0.5 + (j % 2 ? 0.25 : -0.25)) / nx) * W + rnd(-0.3, 0.3) * step,
        y = ((j + 0.5) / ny) * H + rnd(-0.3, 0.3) * step,
        far = Math.min(
          ...cards.map((c) =>
            Math.hypot(
              Math.max(0, Math.abs(x - c.x) - c.w / 2),
              Math.max(0, Math.abs(y - c.y) - c.h / 2),
            ),
          ),
        );
      if (far > s * 0.62) places.push({ x, y, far });
    }
  mixUp(places);
  const things = places.map((p, i) => {
    const kind = ["star", "tick", "star", "mark", "star"][i % 5],
      // Out from the card in a quick patter, with a few late ones in between.
      t0 = i % 4 ? 30 + (p.far / H) * 1100 + rnd(0, 260) : rnd(500, 1150);
    return {
      ...p,
      kind,
      art: kind === "star" ? stars[i % stars.length] : marks[i % marks.length],
      c: ["#f4ecd6", pale[i % pale.length], "#a9cdb9"][i % 3],
      // Out from the card, in a quick patter.
      t0,
      a: rnd(-0.34, 0.34),
      z: rnd(0.68, 1.42),
      ph: rnd(0, TAU),
      off: t0 < 520 ? t0 + rnd(620, 1000) : 1300 + rnd(0, 170),
      vx: rnd(-0.12, 0.12) * H,
      va: rnd(-2.5, 2.5),
      bits: Array.from({ length: 5 }, () => [rnd(0, TAU), rnd(1.3, 1.9)]),
    };
  });
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const q of things) {
      const age = t - q.t0;
      if (age < 0) continue;
      const fall = Math.max(0, t - q.off) / 1000,
        x = q.x + q.vx * fall,
        y = q.y + H * 4 * fall * fall;
      if (y > H + s * 2) continue;
      g.save();
      g.globalAlpha = q.kind === "star" ? Math.min(1, out * 2) : out;
      if (q.kind === "star" && age < 260) {
        putAt(g, glow, q.x, q.y, {
          sx: 0.6 + age / 300,
          o: 1 - age / 260,
        });
        // Little dashes as it is slapped on.
        g.strokeStyle = `rgba(255,246,222,${1 - age / 260})`;
        g.lineWidth = s * 0.05;
        g.lineCap = "round";
        g.beginPath();
        for (const [a, d] of q.bits) {
          const r0 = s * (0.9 + (d - 0.9) * easeOut(age / 260)),
            r1 = r0 + s * 0.22;
          g.moveTo(q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0);
          g.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1);
        }
        g.stroke();
      }
      g.translate(x, y);
      g.rotate(q.a + q.va * fall + Math.sin(t / 210 + q.ph) * 0.05);
      if (q.kind === "tick") {
        g.scale(q.z, q.z);
        tick(g, s, easeInOut(span(age, 0, 230)), q.c);
      } else {
        const land = span(age, 0, q.kind === "star" ? 150 : 110),
          hop = 1 + 0.07 * Math.sin(age / 60) * Math.exp(-age / 160),
          z = q.z * lerp(1.9, 1, easeOut(land)) * hop;
        putAt(g, q.art, 0, 0, { sx: z, o: span(land, 0, 0.5) });
      }
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 140 };
