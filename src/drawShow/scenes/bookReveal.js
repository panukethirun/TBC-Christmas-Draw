// After the storybook: its last page lifts out, folds its top and bottom away and lands as a
// sheet of parchment with the number. For its colour it is illuminated like an old
// manuscript: a gilded vine grows round it while the ground is laid in with the brush. The
// celebration is a row of open books, the paper figures of the story rising out of them.
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  pick,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { angel, bethlehem, KINGS, person, sheep } from "./book.js";
import {
  box,
  disc,
  easeBack,
  grain,
  INK,
  lerp,
  lin,
  pic,
  poly,
  putAt,
  smooth,
  span,
} from "./kit.js";
import { paper, twig } from "./paperArt.js";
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

const OVER = 1.15; // how far the canvas reaches past the number, in its em

/** The parchment w x h the folded page comes down to. */
const parchment = (w, h, k) =>
  pic(w, h, w / 2, h / 2, k, (g) => {
    box(g, -w / 2, -h / 2, w, h);
    paper(g, -w / 2, -h / 2, w, h, "#fcf6e8", "#efe3c8");
  });
/** A soft shadow for something about 100 x 100. */
const softShade = () =>
  pic(160, 160, 80, 80, 0.5, (g) => {
    g.filter = "blur(6px)";
    g.fillStyle = "rgba(3,20,15,.62)";
    g.fillRect(-50, -50, 100, 100);
  });

function carry(o) {
  travel(o, { peak: 1.1, up: 0.03, turn: -1.4 });
  const rv = o.finals[0].rv,
    f = field(o.card, o.number, { pad: OVER }),
    { g, w, h, corner, k } = f,
    flat = parchment(w, h, k);
  f.cv.rig = { f, flat };
  if (!rv) {
    cardPath(g, w, h, corner);
    g.clip();
    return put(g, flat, 0, 0);
  }
  rv.out = performance.now();
  // The page in the card's own measure, its place seen from the number.
  const U = 1 / o.kx,
    P = rv.P * U,
    PH = rv.PH * U,
    left = -0.51 * P,
    top = -0.6 * P,
    page = rv.sheet(),
    shade = softShade(),
    F = P * 5;
  // Part of a page: from a to b down it, drawn at y0 to y1, `wide` as wide.
  const strip = (s, a, b, y0, y1, wide = 1, x = left, pw = P) => {
    const q = s.cv.height / PH,
      mid = x + pw / 2;
    g.drawImage(
      s.cv,
      0,
      (a - top) * q,
      s.cv.width,
      (b - a) * q,
      mid - (pw * wide) / 2,
      y0,
      pw * wide,
      y1 - y0,
    );
  };
  frames(f.cv, o.ms, (t) => {
    const T = t / o.ms,
      bow = Math.sin(Math.PI * span(T, 0, 0.44)),
      a = Math.PI * easeInOut(span(T, 0.3, 0.72)),
      b = Math.PI * easeInOut(span(T, 0.4, 0.84)),
      trim = smooth(span(T, 0.62, 0.92));
    f.wipe();
    const y0 = lerp(top, -h / 2, a / Math.PI),
      y1 = lerp(top + PH, h / 2, b / Math.PI);
    const up = smooth(span(T, 0, 0.35)) * (1 - 0.62 * span(T, 0.6, 1));
    putAt(g, shade, 0.01 * P * (1 - trim), (y0 + y1) / 2 + up * 0.13 * f.em, {
      sx: (P * 1.02) / 100,
      sy: (y1 - y0) / 100,
      o: up * 0.8,
    });
    // It comes away from the book at both edges first, so it is bowed as it is lifted.
    if (a === 0) {
      const n = 64,
        fresh = span(T, 0.02, 0.24),
        grow = (u) => 1 + bow * 0.34 * u * u;
      for (const [s, o] of [
        [rv.page, 1],
        [page, fresh],
      ]) {
        if (!o) continue;
        g.globalAlpha = o;
        const q = s.cv.width / P,
          part = P / n;
        for (let i = 0; i < n; i++) {
          // A little wider than its part, so that no seam shows.
          const more = i < n - 1 ? 0.7 : 0,
            tall = grow((i + 0.5) / n - 0.5);
          g.drawImage(
            s.cv,
            i * part * q,
            0,
            (part + more) * q,
            s.cv.height,
            left + i * part,
            top * tall,
            part + more,
            PH * tall,
          );
        }
      }
      g.globalAlpha = 1;
      // The light on its bend.
      g.beginPath();
      for (let i = 0; i <= 20; i++)
        g.lineTo(left + (i / 20) * P, top * grow(i / 20 - 0.5));
      for (let i = 20; i >= 0; i--)
        g.lineTo(left + (i / 20) * P, (top + PH) * grow(i / 20 - 0.5));
      g.fillStyle = lin(g, left, 0, left + P, 0, [
        [0, `rgba(58,38,12,${bow * 0.34})`],
        [0.4, "rgba(58,38,12,0)"],
        [0.6, "rgba(255,252,240,0)"],
        [1, `rgba(255,252,240,${bow * 0.4})`],
      ]);
      g.fill();
      return;
    }
    // Then the top and the bottom are folded behind it.
    for (const [turn, m, from, far] of [
      [a, -1, -h / 2, top],
      [b, 1, h / 2, top + PH],
    ]) {
      if (turn > Math.PI / 2) continue;
      const n = 12,
        c = Math.cos(turn),
        s = Math.sin(turn),
        at = (i) => {
          const d = (Math.abs(far - from) * i) / n,
            p = F / (F + d * s);
          return [from + m * d * c * p, p, from + m * d];
        };
      for (let i = 0; i < n; i++) {
        const [ya, pa, ra] = at(i),
          [yb, pb, rb] = at(i + 1);
        strip(
          page,
          Math.min(ra, rb),
          Math.max(ra, rb),
          Math.min(ya, yb) - 0.3,
          Math.max(ya, yb) + 0.3,
          (pa + pb) / 2,
        );
      }
      g.fillStyle = `rgba(48,32,10,${0.55 * s})`;
      const [ye, pe] = at(n),
        mid = left + P / 2;
      poly(g, [
        [left, from],
        [left + P, from],
        [mid + (P / 2) * pe, ye],
        [mid - (P / 2) * pe, ye],
      ]);
      g.fill();
    }
    g.save();
    const pw = lerp(P, w, trim),
      x = lerp(left, -w / 2, trim);
    box(g, x, -h / 2, pw, h, corner * trim);
    g.clip();
    strip(page, -h / 2, h / 2, -h / 2, h / 2, 1, x, pw);
    g.globalAlpha = trim;
    g.drawImage(flat.cv, x, -h / 2, pw, h);
    g.globalAlpha = 1;
    // The creases catch the light.
    for (const [q, y, s] of [
      [a, -h / 2, 1],
      [b, h / 2, -1],
    ]) {
      const c = Math.sin(q) * 0.5 + 0.2 * (q / Math.PI) * (1 - trim);
      g.fillStyle = lin(g, 0, y, 0, y + s * f.em * 0.12, [
        [0, `rgba(255,253,244,${c})`],
        [0.4, `rgba(96,70,32,${c * 0.35})`],
        [1, "rgba(96,70,32,0)"],
      ]);
      g.fillRect(x, Math.min(y, y + s * f.em * 0.12), pw, f.em * 0.12);
    }
    g.restore();
  });
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
    duration: ms * 0.92,
    fill: "forwards",
  });

/** The outline of the card as points a step apart, clockwise from its top left corner. */
function outline(w, h, r) {
  const pts = [],
    go = (x0, y0, x1, y1) => {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6));
      for (let i = 0; i < n; i++)
        pts.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]);
    },
    turn = (cx, cy, a) => {
      for (let i = 0; i < 6; i++) {
        const q = a + (i / 6) * (TAU / 4);
        pts.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
      }
    },
    X = w / 2,
    Y = h / 2;
  go(-X + r, -Y, X - r, -Y);
  turn(X - r, -Y + r, -TAU / 4);
  go(X, -Y + r, X, Y - r);
  turn(X - r, Y - r, 0);
  go(X - r, Y, -X + r, Y);
  turn(-X + r, Y - r, TAU / 4);
  go(-X, Y - r, -X, -Y + r);
  turn(-X + r, -Y + r, TAU / 2);
  return pts;
}

/** A leaf of the vine, s long, lying along x: leaf gold or gouache, with a pen outline. */
const paintLeaf = (s, k, [light, mid, dark], lobes) =>
  pic(s * 1.3, s * 1.2, s * 0.1, s * 0.6, k, (g) => {
    g.beginPath();
    g.moveTo(0, 0);
    if (lobes) {
      for (const m of [-1, 1]) {
        g.moveTo(0, 0);
        g.bezierCurveTo(
          s * 0.02,
          m * s * 0.3,
          s * 0.16,
          m * s * 0.5,
          s * 0.36,
          m * s * 0.46,
        );
        g.quadraticCurveTo(s * 0.34, m * s * 0.3, s * 0.44, m * s * 0.24);
        g.quadraticCurveTo(s * 0.6, m * s * 0.36, s * 0.74, m * s * 0.24);
        g.quadraticCurveTo(s * 0.72, m * s * 0.12, s * 1.06, 0);
        g.lineTo(0, 0);
      }
    } else {
      g.bezierCurveTo(s * 0.2, -s * 0.42, s * 0.66, -s * 0.4, s, 0);
      g.bezierCurveTo(s * 0.66, s * 0.4, s * 0.2, s * 0.42, 0, 0);
    }
    g.fillStyle = lin(g, 0, -s * 0.4, s * 0.5, s * 0.5, [
      [0, light],
      [0.45, mid],
      [1, dark],
    ]);
    g.fill();
    g.strokeStyle = "rgba(48,30,8,.75)";
    g.lineWidth = s * 0.045;
    g.stroke();
    g.strokeStyle = "rgba(255,250,228,.75)";
    g.lineWidth = s * 0.035;
    g.beginPath();
    g.moveTo(s * 0.08, -s * 0.01);
    g.quadraticCurveTo(s * 0.5, -s * 0.08, s * 0.88, 0);
    g.stroke();
  });
const GOLD = ["#fff0c0", "#c9a45a", "#7d5a24"],
  GREEN = ["#8db59b", "#3f7d64", "#1c4a3a"],
  BLUE = ["#b4c9d2", "#64889c", "#2f4c60"];

/** The ground as it will be when all is laid in: gouache in the band colour, diapered. */
const paintGround = (w, h, band, k) =>
  pic(w, h, w / 2, h / 2, k, (g) => {
    g.fillStyle = band;
    g.fillRect(-w / 2, -h / 2, w, h);
    // The strokes it was laid with.
    for (let i = 0; i < 150; i++) {
      const x = rnd(-w / 2, w / 2),
        y = rnd(-h / 2, h / 2),
        s = rnd(0.06, 0.2) * w,
        a = rnd(-0.5, 0.1);
      g.strokeStyle = i % 2 ? tone(band, 0.3, 0.12) : tone(band, -0.35, 0.1);
      g.lineWidth = rnd(0.02, 0.07) * h;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + s * 0.5,
        y + a * s * 0.6,
        x + s * Math.cos(a),
        y + s * Math.sin(a),
      );
      g.stroke();
    }
    // The pattern of the old gilders: a net of fine lines with a dot in every mesh.
    const m = h / 7;
    g.strokeStyle = tone(band, -0.4, 0.2);
    g.lineWidth = h * 0.004;
    g.beginPath();
    for (let x = -w; x < w; x += m) {
      g.moveTo(x, -h / 2);
      g.lineTo(x + h, h / 2);
      g.moveTo(x, h / 2);
      g.lineTo(x + h, -h / 2);
    }
    g.stroke();
    g.fillStyle = tone(band, 0.65, 0.55);
    for (let i = -20; i < 20; i++)
      for (let j = 0; j < 7; j++) {
        disc(
          g,
          -w / 2 + (i + (j % 2) / 2) * m + m * 0.5,
          -h / 2 + (j + 0.5) * m,
          h * 0.006,
        );
        g.fill();
      }
    grain(g, -w / 2, -h / 2, w, h, 1100, "rgba(40,16,4,.14)", "#ffffff2e");
  });

const GROW = 720, // the vine has met round the page
  LAY = [120, 830]; // the ground is laid in
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig?.flat),
    f = old?.rig.f ?? field(card, number, { pad: OVER }),
    { g, w, h, em, corner, k } = f,
    flat = old?.rig.flat ?? parchment(w, h, k),
    ground = paintGround(w, h, band, k),
    shade = softShade(),
    front = field(card, number, { pad: 0.6, front: true }),
    v = front.g;
  const ink = number.animate([{ color: INK }, { color: INK }], 9999);

  // The vine: two stems from opposite corners, winding in and out along the edge.
  const rim = outline(w, h, corner),
    N = rim.length,
    half = N >> 1,
    wave = Math.max(4, Math.round((w + h) / (em * 0.56))),
    stem = (i0) =>
      Array.from({ length: half + 1 }, (_, i) => {
        const [x, y] = rim[(i0 + i) % N],
          [xa, ya] = rim[(i0 + i + N - 1) % N],
          [xb, yb] = rim[(i0 + i + 1) % N],
          L = Math.hypot(xb - xa, yb - ya) || 1,
          q = i / half,
          d =
            em *
            0.05 *
            Math.sin(q * wave * Math.PI) *
            Math.min(1, q * 8, (1 - q) * 8);
        return {
          x: x + ((yb - ya) / L) * d,
          y: y - ((xb - xa) / L) * d,
          a: Math.atan2(yb - ya, xb - xa),
        };
      }),
    stems = [stem(0), stem(half)],
    leaves = [
      paintLeaf(em * 0.2, k, GOLD, true),
      paintLeaf(em * 0.17, k, GREEN),
      paintLeaf(em * 0.15, k, BLUE),
      paintLeaf(em * 0.15, k, GOLD),
    ],
    sprigs = stems.flatMap((s, m) =>
      Array.from({ length: wave * 2 }, (_, i) => {
        const q = (i + 0.5) / (wave * 2),
          at = s[Math.round(q * half)],
          out = i % 4 < 2 ? 1 : -1;
        return {
          ...at,
          q,
          a: at.a - out * (i % 2 ? 1.15 : 0.62),
          leaf: leaves[i % 2 ? 1 + (((i >> 1) + m) % 3) : 0],
          s: rnd(0.88, 1.1) * (out > 0 ? 1 : 0.72),
        };
      }),
    ),
    // Tendrils that curl away from the page, a bead of gold in each.
    curls = stems.flatMap((s) =>
      Array.from({ length: wave >> 1 }, (_, i) => {
        const q = (i * 2 + 1.5) / wave,
          at = s[Math.round(q * half)];
        return { ...at, q, r: em * rnd(0.075, 0.1) };
      }),
    );
  // The brush: dabs follow the vine and work their way in towards the number.
  const near = stems.flatMap((s) =>
      s
        .filter((_, i) => i % 6 === 0)
        .map((q, i, l) => ({ ...q, q: i / l.length })),
    ),
    step = h * 0.13,
    dabs = [];
  for (let y = step / 2; y < h + step; y += step)
    for (let x = step / 2; x < w + step; x += step) {
      const X = x - w / 2 + rnd(-0.3, 0.3) * step,
        Y = y - h / 2 + rnd(-0.3, 0.3) * step;
      let at = 9,
        a = 0;
      for (const n of near) {
        const v = n.q * 0.6 + (Math.hypot(n.x - X, n.y - Y) / h) * 0.62;
        if (v < at) [at, a] = [v, n.a];
      }
      dabs.push({
        x: X + w / 2,
        y: Y + h / 2,
        at: Math.min(0.87, at + rnd(-0.03, 0.04)),
        r: step * rnd(1.05, 1.35),
        a: a + rnd(-0.4, 0.4),
      });
    }
  // The mark of the brush, ragged where its hairs ran on; 60 is its size.
  const mark = () => {
    const ends = Array.from({ length: 15 }, (_, i) => {
      const y = (i - 7) * 7.6;
      return [78 * Math.sqrt(Math.max(0.1, 1 - (y / 60) ** 2)), y];
    });
    return [
      ...ends.map(([x, y]) => [x + rnd(-6, 18), y]),
      ...ends.reverse().map(([x, y]) => [-x - rnd(-6, 12), y]),
    ];
  };
  for (const d of dabs) d.mark = mark();
  const colour = g.createPattern(ground.cv, "no-repeat");
  colour.setTransform(
    new DOMMatrix()
      .translate(-w / 2, -h / 2)
      .scale(w / ground.cv.width, h / ground.cv.height),
  );
  const dab = (d, size, fill) => {
    const c = (Math.cos(d.a) * size) / 60,
      s = (Math.sin(d.a) * size) / 60;
    poly(
      g,
      d.mark.map(([x, y]) => [
        d.x - w / 2 + x * c - y * s,
        d.y - h / 2 + x * s + y * c,
      ]),
    );
    g.fillStyle = fill;
    g.fill();
  };
  // The page is laid down once; the paint then stays where it was put.
  f.wipe();
  putAt(g, shade, 0, 0.05 * em, { sx: w / 100, sy: h / 100, o: 0.8 });
  g.save();
  cardPath(g, w, h, corner);
  g.clip();
  put(g, flat, 0, 0);
  const motes = [];
  let shown = null;
  const END = LAY[1] + 40;
  await frames(f.cv, END, (t, dt, sec) => {
    front.wipe();
    const p = span(t, ...LAY) * 1.05;
    for (const d of dabs) {
      const q = span(p, d.at, d.at + 0.11);
      if (q <= 0 || d.done) continue;
      // Wet at its edge: darker there, a hair larger.
      if (!d.wet) dab(d, d.r * 0.5, tone(band, -0.5, 0.2));
      d.wet = true;
      d.done = q === 1;
      dab(d, d.r * (0.3 + 0.7 * easeOut(q)), colour);
    }

    // The vine lies over it all, but never over the number.
    const grown = easeInOut(span(t, 0, GROW)) * 0.4 + 0.6 * span(t, 0, GROW);
    v.lineCap = v.lineJoin = "round";
    for (const [lw, col] of [
      [0.042, "rgba(48,30,8,.85)"],
      [0.028, "#b8904a"],
      [0.01, "#fff2c8"],
    ]) {
      v.lineWidth = em * lw;
      v.strokeStyle = col;
      for (const s of stems) {
        v.beginPath();
        const n = Math.floor(grown * half);
        for (let i = 0; i <= n; i++) v.lineTo(s[i].x, s[i].y);
        v.stroke();
      }
      for (const c of curls) {
        const q = easeOut(span(grown, c.q, c.q + 0.2));
        if (!q) continue;
        v.beginPath();
        for (let i = 0; i <= 22 * q; i++) {
          const u = i / 22,
            a = c.a - TAU / 4 + u * 5.4,
            r = c.r * (1 - u * 0.72);
          v.lineTo(
            c.x + Math.cos(c.a - 0.5) * c.r - Math.cos(a + 1.1) * r,
            c.y + Math.sin(c.a - 0.5) * c.r - Math.sin(a + 1.1) * r,
          );
        }
        v.stroke();
      }
    }
    for (const s of sprigs) {
      const q = span(grown, s.q, s.q + 0.13);
      if (q)
        putAt(v, s.leaf, s.x, s.y, {
          a: s.a + (1 - easeOut(q)) * 0.9,
          sx: Math.max(0.01, easeBack(q)) * s.s,
        });
    }
    // Flecks of leaf gold come off the growing tips.
    if (t < GROW)
      for (const s of stems)
        if (Math.random() < dt / 22) {
          const at = s[Math.floor(grown * half)];
          motes.push({
            x: at.x,
            y: at.y,
            vx: rnd(-1, 1) * em * 0.5,
            vy: rnd(-0.9, 0.2) * em * 0.5,
            s: em * rnd(0.012, 0.03),
            a: rnd(0, TAU),
            age: 0,
          });
        }
    for (const q of motes) {
      q.age += dt;
      q.x += q.vx * sec;
      q.y += q.vy * sec;
      const o = 1 - q.age / 520;
      if (o <= 0) continue;
      v.save();
      v.globalAlpha = o;
      v.translate(q.x, q.y);
      v.rotate(q.a + q.age / 160);
      v.scale(1, Math.cos(q.age / 70 + q.a));
      v.fillStyle = "#f6dfa0";
      v.fillRect(-q.s, -q.s * 0.7, q.s * 2, q.s * 1.4);
      v.restore();
    }
    if (t > LAY[1] - 40) shown ??= settle(layer, 200);
  });
  await (shown ?? settle(layer, 200));
  ink.cancel();
  // The gold sinks into the finished card.
  const gone = front.cv.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 220,
    fill: "forwards",
  });
  await gone.finished.catch(() => {});
  f.cv.remove();
  front.cv.remove();
}

/* ===== The celebration ===== */

/** A figure cut out of paper: what paint() draws, with a white border round it. */
function cutOut(w, h, ox, oy, k, edge, paint) {
  const art = pic(w, h, ox, oy, k, paint),
    white = pic(w, h, ox, oy, k, (g) => {
      put(g, art, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#f8f1de";
      g.fillRect(-ox, -oy, w, h);
    });
  return pic(w, h, ox, oy, k, (g) => {
    for (let i = 0; i < 12; i++)
      put(
        g,
        white,
        Math.cos((i / 12) * TAU) * edge,
        Math.sin((i / 12) * TAU) * edge,
      );
    put(g, art, 0, 0);
  });
}
/** An open book, w wide, seen from a little above; its spine at the origin. */
const paintBook = (w, k) =>
  pic(w * 1.1, w * 0.4, w * 0.55, w * 0.24, k, (g) => {
    g.fillStyle = "rgba(3,18,14,.4)";
    disc(g, 0, w * 0.09, w * 0.52, w * 0.055);
    g.fill();
    for (const m of [-1, 1]) {
      g.save();
      g.scale(m, 1);
      poly(g, [
        [0, w * 0.085],
        [w * 0.5, w * 0.05],
        [w * 0.43, -w * 0.15],
        [0, -w * 0.12],
      ]);
      g.fillStyle = lin(g, 0, 0, w * 0.5, 0, [
        [0, "#3d2316"],
        [1, "#8d5c40"],
      ]);
      g.fill();
      for (let i = 4; i >= 0; i--) {
        const d = i * w * 0.008;
        g.beginPath();
        g.moveTo(0, w * 0.065 + d * 0.5);
        g.bezierCurveTo(
          w * 0.08,
          -w * 0.01 + d,
          w * 0.3,
          w * 0.02 + d,
          w * 0.475,
          w * 0.022 + d,
        );
        g.lineTo(w * 0.41, -w * 0.16 + d);
        g.bezierCurveTo(
          w * 0.26,
          -w * 0.165 + d,
          w * 0.08,
          -w * 0.2 + d,
          0,
          -w * 0.13 + d,
        );
        g.closePath();
        g.fillStyle = i
          ? i % 2
            ? "#d8c8a2"
            : "#efe4c8"
          : lin(g, 0, 0, w * 0.46, 0, [
              [0, "#c9b78e"],
              [0.16, "#f1e7cd"],
              [0.5, "#fdf8ea"],
              [1, "#eee2c6"],
            ]);
        g.fill();
      }
      g.strokeStyle = "rgba(94,72,40,.4)";
      g.lineWidth = w * 0.006;
      g.beginPath();
      for (let i = 0; i < 5; i++) {
        const y = -w * (0.125 - i * 0.027);
        g.moveTo(w * (0.09 + i * 0.004), y - w * 0.012);
        g.quadraticCurveTo(
          w * 0.2,
          y - w * 0.02,
          w * (0.36 + i * 0.012),
          y + w * 0.002,
        );
      }
      g.stroke();
      g.restore();
    }
  });
/** A storybook castle, u its hundredth. */
function castle(g, u) {
  g.scale(u, u);
  const wall = (x, w, h, c = ["#d9c7a0", "#8f7650"]) => {
      g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [
        [0, c[0]],
        [1, c[1]],
      ]);
      g.fillRect(x - w / 2, -h, w, h);
      for (let i = 0; i < 3; i++)
        g.fillRect(
          x - w / 2 + (i * w) / 2.6,
          -h - w * 0.14,
          w * 0.22,
          w * 0.15,
        );
    },
    roof = (x, w, h, top) => {
      poly(g, [
        [x - w * 0.62, -h],
        [x + w * 0.62, -h],
        [x, -top],
      ]);
      g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [
        [0, "#6d94a6"],
        [0.5, "#4c7288"],
        [1, "#2b4557"],
      ]);
      g.fill();
      g.strokeStyle = "#7a5a26";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, -top);
      g.lineTo(x, -top - 9);
      g.stroke();
      poly(g, [
        [x, -top - 9],
        [x + 9, -top - 6.5],
        [x, -top - 4],
      ]);
      g.fillStyle = "#a4505a";
      g.fill();
    },
    slit = (x, y, w = 3.4) => {
      box(g, x - w / 2, y, w, w * 2.1, [w / 2, w / 2, 0, 0]);
      g.fillStyle = "#5a4526";
      g.fill();
    };
  wall(0, 26, 72);
  roof(0, 26, 72, 104);
  wall(0, 78, 38);
  for (const x of [-37, 37]) {
    wall(x, 20, 54);
    roof(x, 20, 54, 80);
    slit(x, -44);
    slit(x, -26);
  }
  slit(0, -64, 4.4);
  slit(-18, -28);
  slit(18, -28);
  box(g, -8, -22, 16, 22, [8, 8, 0, 0]);
  g.fillStyle = lin(g, 0, -22, 0, 0, [
    [0, "#6b4a2e"],
    [1, "#3a2413"],
  ]);
  g.fill();
}
function paperTree(g, u) {
  g.scale(u, u);
  g.fillStyle = "#5c3a22";
  g.fillRect(-4, -14, 8, 14);
  for (let i = 0; i < 4; i++) {
    const y = -12 - i * 19,
      s = 34 - i * 7;
    poly(g, [
      [-s, y],
      [0, y - 34],
      [s, y],
    ]);
    g.fillStyle = lin(g, -s, 0, s, 0, [
      [0, "#5f9a82"],
      [0.5, "#3a7560"],
      [0.5, "#255846"],
      [1, "#1b4537"],
    ]);
    g.fill();
  }
  g.fillStyle = "#efdca8";
  for (const [x, y] of [
    [-16, -20],
    [10, -24],
    [-6, -42],
    [11, -46],
    [0, -64],
  ]) {
    disc(g, x, y, 2.6);
    g.fill();
  }
  starShape(g, 0, -106, 9);
  g.fillStyle = "#e2c27a";
  g.fill();
}
function starShape(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU,
      q = i % 2 ? 0.24 : i % 4 ? 0.5 : 1;
    g.lineTo(x + Math.sin(a) * q * r, y - Math.cos(a) * q * r);
  }
  g.closePath();
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    s = H * 0.0023, // a hundredth of a figure
    edge = H * 0.005,
    cut = (w, h, foot, paint) =>
      cutOut(w * s, h * s, (w / 2) * s, foot * s, k, edge, paint);
  const kinds = [
    cut(112, 128, 120, (q) => castle(q, s)),
    cut(84, 126, 120, (q) => paperTree(q, s)),
    cut(70, 100, 92, (q) =>
      person(q, 0, 0, 2.5 * s, ...KINGS[1], {
        crown: true,
        beard: "#4a3528",
        hold: "#b08c49",
      }),
    ),
    cut(96, 70, 62, (q) => sheep(q, 0, 0, 3.4 * s)),
    cut(120, 100, 86, (q) => angel(q, 0, 0, 2.3 * s, false)),
    cut(120, 60, 50, (q) => bethlehem(q, 0, 0, 4 * s)),
  ];
  const starry = [
    ["#fff3cf", "#c9a45a"],
    ...bands.map((b) => [tone(b, 0.45), b]),
  ].map(([a, b]) =>
    cut(60, 60, 30, (q) => {
      starShape(q, 0, 0, 25 * s);
      q.fillStyle = lin(q, -20 * s, -20 * s, 20 * s, 20 * s, [
        [0, a],
        [1, b],
      ]);
      q.fill();
    }),
  );
  const leaf = pic(H * 0.07, H * 0.09, H * 0.035, H * 0.045, k, (q) => {
    const a = H * 0.03,
      b = H * 0.04;
    box(q, -a, -b, a * 2, b * 2);
    paper(q, -a, -b, a * 2, b * 2, "#fdf8ea", "#eadfc2");
    twig(q, -a * 0.6, b * 0.5, a * 1.2, -0.3);
    q.fillStyle = "rgba(94,72,40,.45)";
    for (let i = 0; i < 5; i++)
      q.fillRect(
        -a * 0.7,
        -b * 0.75 + i * b * 0.19,
        a * (i % 2 ? 1.1 : 1.4),
        1,
      );
  });
  const glow = paintGlow(H * 0.2, "255,240,200", 0.5);
  const books = [0.1, 0.3, 0.5, 0.7, 0.9].map((x, i) => ({
    x: W * x,
    y: H * (i % 2 ? 0.965 : 0.93),
    s: [1.05, 0.86, 1, 0.86, 1.05][i],
    t0: Math.abs(i - 2) * 50 - 60,
  }));
  const book = paintBook(H * 0.3, k);
  // Every book lets its figures go one after another; they part to both sides of the cards.
  const flights = books.flatMap((b, i) =>
    Array.from({ length: 4 }, (_, j) => {
      const mid = i === 2;
      return {
        b,
        art: j % 2 ? pick(starry) : kinds[(i * 2 + (j >> 1) * 3 + 1) % 6],
        star: j % 2,
        t0: b.t0 + 110 + j * 190 + rnd(0, 70),
        // Out from behind the cards.
        x:
          b.x +
          rnd(-0.05, 0.05) * W +
          (mid ? (j % 2 ? 1 : -1) * 0.12 : (i - 2) % 2 ? (i - 2) * 0.09 : 0) *
            W,
        up: H * (j % 2 ? rnd(0.55, 1) : rnd(0.42, 0.95) - (j > 1 ? 0.2 : 0)),
        life: rnd(1150, 1450),
        ph: rnd(0, TAU),
        z: rnd(0.85, 1.12),
      };
    }),
  );
  const pages = Array.from({ length: 12 }, (_, i) => ({
    b: books[i % 5],
    t0: rnd(60, 750),
    vx: rnd(-0.16, 0.16) * W,
    up: rnd(0.4, 0.95) * H,
    ph: rnd(0, TAU),
    va: rnd(1.5, 4) * pick([-1, 1]),
    z: rnd(0.6, 1),
  }));
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const b of books) {
      const q =
        easeBack(span(t, b.t0, b.t0 + 300)) * smooth(clamp(out * 1.4, 0, 1));
      if (q <= 0) continue;
      putAt(g, glow, b.x, b.y - H * 0.08, {
        sx: b.s * 1.2,
        sy: b.s,
        o: 0.5 * q,
      });
      // It opens from the spine as it comes up.
      putAt(g, book, b.x, b.y + (1 - q) * H * 0.16, {
        sx: b.s * (0.25 + 0.75 * q),
        sy: b.s,
      });
    }
    for (const p of pages) {
      const q = span(t, p.t0, p.t0 + 1300);
      if (q <= 0 || q >= 1) continue;
      putAt(
        g,
        leaf,
        p.b.x + p.vx * easeOut(q) + Math.sin(q * 7 + p.ph) * W * 0.012,
        p.b.y - H * 0.06 - p.up * easeOut(q) + q * q * H * 0.12,
        {
          a: p.ph + p.va * q,
          sx: p.z,
          sy: p.z * Math.cos(q * 9 + p.ph),
          o: Math.min(1, q * 9, (1 - q) * 4) * out,
        },
      );
    }
    for (const f of flights) {
      const q = span(t, f.t0, f.t0 + f.life);
      if (q <= 0 || q >= 1) continue;
      // It stands up out of the fold first, then comes free and sways as it drifts.
      const rise = easeBack(span(q, 0, 0.24)),
        go = smooth(span(q, 0.12, 1)),
        free = span(q, 0.15, 0.4),
        x = lerp(f.b.x, f.x, go) + Math.sin(q * 6 + f.ph) * W * 0.012 * free,
        y = f.b.y - H * 0.045 - f.up * go;
      putAt(g, f.art, x, y, {
        a: Math.sin(q * 7 + f.ph) * 0.16 * free,
        sx: f.z * (1 - free * 0.35 * (1 - Math.cos(q * 8 + f.ph)) * 0.5),
        sy: f.z * Math.max(0.02, rise),
        o: Math.min(1, (1 - q) * 5) * out,
      });
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 0 };
