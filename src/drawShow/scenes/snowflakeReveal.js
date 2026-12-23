// After the paper snowflake: the flake wheels to the centre with the number, shaking off its
// last scraps. For the colour a folded sheet in the band colour is laid on it and opened,
// crease by crease, top and bottom and then like two doors, until it is the card and the flake
// drops away behind. The celebration lets paper flakes on threads and paper chains down from
// above.
import { clamp, easeInOut, easeOut, pick, put, rnd, TAU } from "../paintKit.js";
import { hexOf, paintFigures } from "./jarReveal.js";
import { easeBack, grain, lerp, lin, pic, putAt, smooth, span } from "./kit.js";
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
import { CUTS, paintWedge } from "./snowflake.js";

/** From the middle of the card to the top of the stage, in the card's pixels. */
const roomAbove = (card) => {
  const b = card.getBoundingClientRect(),
    stage = card.closest(".draw-display");
  return stage
    ? ((b.top + b.height / 2 - stage.getBoundingClientRect().top) *
        card.offsetWidth) /
        b.width
    : card.offsetHeight * 1.5;
};

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  if (!rv) return void travel(o);
  const f = field(card, number, { pad: 2.2 }),
    { g, em } = f,
    // The number grows more than the flake, which has to stay inside the stage; but it must
    // not get so small that the figures hang over its edge.
    z0 = f.em / rv.fs,
    z1 = clamp((roomAbove(card) * 0.97) / rv.R, (em * 1.42) / rv.R, z0);
  travel(o, { peak: 1.08, up: 0.06 });
  rv.gone = true;
  const draw = (z, a, y = 0, o = 1) => {
    const d = rv.R * z * 0.02;
    putAt(g, rv.shade, d, y + d * 1.7, { a, sx: z, o: 0.5 * o });
    putAt(g, rv.flake, 0, y, { a, sx: z, o });
    putAt(g, rv.relief, 0, y, { a, sx: z, o });
  };
  const bits = [];
  let owed = 0;
  const step = (t, dt = 0) => {
    f.wipe();
    const q = easeInOut(span(t, 0, ms * 0.86)),
      // A third of a turn, a little too far and back: its arms end where they were.
      u = span(t, 0, ms * 0.7),
      turn =
        (TAU / 3) * easeInOut(u) +
        (u < 1
          ? 0
          : 0.09 *
            Math.sin((Math.PI * (t - ms * 0.7)) / (ms * 0.15)) *
            (1 - span(t, ms * 0.7, ms))),
      z = lerp(z0, z1, q);
    const sec = dt / 1000;
    for (owed += t < ms * 0.6 ? dt : 0; owed > 42; owed -= 42) {
      const a = rnd(0, TAU),
        r = rv.R * z * rnd(0.5, 0.95);
      bits.push({
        s: pick(rv.scraps),
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        vx: -Math.sin(a) * em * rnd(1, 2.4),
        vy: Math.cos(a) * em * rnd(0.6, 1.6) - em * 0.6,
        a: rnd(0, TAU),
        va: rnd(-5, 5),
        ph: rnd(0, TAU),
        z: z * rnd(0.3, 0.55),
      });
    }
    draw(z, rv.REST + turn);
    for (const b of bits) {
      b.vx *= Math.exp(-1.5 * sec);
      b.vy += em * 6.5 * sec;
      b.ph += 8 * sec;
      b.a += b.va * sec;
      b.x += (b.vx + Math.sin(b.ph) * em * 0.5) * sec;
      b.y += b.vy * sec;
      putAt(g, b.s, b.x, b.y, {
        a: b.a,
        sx: b.z,
        sy: b.z * Math.cos(b.ph),
        o: 1 - span(t, ms * 0.8, ms),
      });
    }
  };
  f.cv.rig = {
    // The flake as it was left, dropping away: q from 0 to 1.
    drop(q) {
      f.wipe();
      if (q >= 1) return;
      draw(
        z1 * (1 - 0.12 * q),
        rv.REST + TAU / 3 + q * 0.7,
        q * q * em * 3.4,
        1 - smooth(span(q, 0.6, 1)),
      );
    },
  };
  step(0);
  frames(f.cv, ms, step);
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], {
    duration: ms * 0.88,
    fill: "forwards",
  });

/* ---------- the folded sheet ---------- */

const LAND = 250, // the packet lies on the flake
  LEAF = 260, // how long one fold takes
  TOP = LAND + 10,
  FOOT = TOP + 95,
  LEFT = FOOT + 165,
  RIGHT = LEFT + 85,
  END = RIGHT + LEAF + 30;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig),
    f = field(card, number, { pad: 1.1 }),
    { g, w, h, em, corner, k } = f;
  // Over the number, under the finished card.
  f.cv.style.zIndex = 0;
  const figures = paintFigures(number, k),
    back = hexOf(tone(band, -0.07));
  /** One side of the open sheet; its creases catch the light. */
  const side = (base, m) =>
    pic(w, h, w / 2, h / 2, k, (q) => {
      cardPath(q, w, h, corner);
      q.fillStyle = base;
      q.fill();
      q.clip();
      grain(
        q,
        -w / 2,
        -h / 2,
        w,
        h,
        1300,
        tone(band, -0.4, 0.16),
        tone(band, 0.6, 0.2),
      );
      const crease = (x, y, across) => {
        for (const d of [-1, 1]) {
          q.save();
          q.translate(x, y);
          if (across) q.rotate(TAU / 4);
          q.fillStyle = lin(q, 0, 0, d * em * 0.12, 0, [
            [0, tone(band, d * m > 0 ? 0.5 : -0.42, 0.55)],
            [0.3, tone(band, d * m > 0 ? 0.5 : -0.42, 0.2)],
            [1, tone(band, d * m > 0 ? 0.5 : -0.42, 0)],
          ]);
          q.fillRect(d > 0 ? 0 : -em * 0.12, -w, em * 0.12, w * 2);
          q.restore();
        }
      };
      crease(-w / 4, 0);
      crease(w / 4, 0);
      crease(0, -h / 4, true);
      crease(0, h / 4, true);
    });
  const inside = side(band, 1),
    outside = side(back, -1),
    shade = pic(w * 1.3, h * 1.6, w * 0.65, h * 0.8, 0.5, (q) => {
      q.filter = `blur(${em * 0.05}px)`;
      q.fillStyle = "rgba(4,20,15,.6)";
      cardPath(q, w, h, corner);
      q.fill();
    });
  /** A part of one side of the sheet, x0 to x1 and y0 to y1 of the whole. */
  const cut = (s, x0, y0, x1, y1) =>
    g.drawImage(
      s.cv,
      (x0 + w / 2) * k,
      (y0 + h / 2) * k,
      (x1 - x0) * k,
      (y1 - y0) * k,
      x0,
      y0,
      x1 - x0,
      y1 - y0,
    );
  const spring = (t, t0) => {
    const u = span(t, t0, t0 + LEAF);
    // It falls open, and lifts once more a little when it lands.
    return u < 1
      ? smooth(u) ** 0.85
      : 1 -
          0.05 *
            Math.exp(-(t - t0 - LEAF) / 55) *
            Math.abs(Math.sin((t - t0 - LEAF) / 34));
  };
  const settled = new Promise((r) => setTimeout(r, END)).then(() =>
    settle(layer, 180),
  );
  await Promise.race([
    frames(f.cv, END + 240, (t) => {
      f.wipe();
      old?.rig.drop(span(t, END - 190, END + 230));
      const come = span(t, 0, LAND),
        q = easeOut(come),
        up = spring(t, TOP),
        low = spring(t, FOOT),
        left = spring(t, LEFT),
        right = spring(t, RIGHT),
        // How far each edge of what is open lies from the middle.
        X = w / 4,
        Y = h / 4,
        edge = (v, a, b) => a + (b - a) * Math.max(0, -Math.cos(Math.PI * v)),
        top = -edge(up, Y, h / 2),
        foot = edge(low, Y, h / 2),
        x0 = -edge(left, X, w / 2),
        x1 = edge(right, X, w / 2),
        y1 = (1 - q) * -em * 1.5,
        a = (1 - q) * -1.1,
        z =
          lerp(0.55, 1, q) *
          (1 + 0.05 * Math.sin(Math.PI * span(t, LAND - 60, LAND + 90)));
      g.save();
      g.translate(0, y1);
      g.rotate(a);
      g.scale(z, z);
      g.globalAlpha = span(come, 0, 0.3);
      // Its shade on the flake.
      putAt(
        g,
        shade,
        (x0 + x1) / 2,
        (top + foot) / 2 + em * lerp(0.2, 0.05, q),
        {
          sx: (x1 - x0) / w,
          sy: (foot - top) / h,
          o: 0.9,
        },
      );
      // The middle: at first the backs of the two doors, folded over it.
      const door = (s, dir, v) => {
        // From its crease outwards when open, inwards when shut.
        const co = -Math.cos(Math.PI * v),
          si = Math.sin(Math.PI * v);
        if (Math.abs(co) < 0.01) return;
        g.save();
        g.translate(dir * X, 0);
        g.scale(co, 1 + 0.07 * si);
        g.translate(-dir * X, 0);
        const [a0, a1] = dir > 0 ? [X, w / 2] : [-w / 2, -X];
        cut(s, a0, top, a1, foot);
        g.fillStyle = `rgba(46,18,2,${(co < 0 ? 0.3 : 0.42) * si})`;
        g.fillRect(a0, top, a1 - a0, foot - top);
        g.restore();
      };
      cut(inside, -X, top, X, foot);
      if (left > 0 || right > 0) {
        // Their shade as they lift off it.
        const si = Math.max(
          Math.sin(Math.PI * Math.min(1, left)),
          Math.sin(Math.PI * Math.min(1, right)),
        );
        g.fillStyle = `rgba(46,18,2,${0.22 * si})`;
        g.fillRect(-X, top, X * 2, foot - top);
      }
      door(left < 0.5 ? outside : inside, -1, left);
      door(right < 0.5 ? outside : inside, 1, right);
      // The flaps at top and foot, folded over all that.
      const flap = (dir, v) => {
        if (v >= 0.5 && left > 0) return;
        const co = -Math.cos(Math.PI * v),
          si = Math.sin(Math.PI * v);
        if (Math.abs(co) < 0.01) return;
        g.save();
        g.translate(0, dir * Y);
        g.scale(1 + 0.05 * si, co);
        g.translate(0, -dir * Y);
        const [b0, b1] = dir > 0 ? [Y, h / 2] : [-h / 2, -Y];
        cut(outside, -X, b0, X, b1);
        g.fillStyle = `rgba(46,18,2,${(co < 0 ? 0.3 : 0.42) * si})`;
        g.fillRect(-X, b0, X * 2, b1 - b0);
        g.restore();
      };
      flap(-1, up);
      flap(1, low);
      // The figures show clean on as much of the sheet as there is.
      g.beginPath();
      g.rect(x0, top, x1 - x0, foot - top);
      g.clip();
      g.scale(1 / z, 1 / z);
      g.rotate(-a);
      g.translate(0, -y1);
      put(g, figures, 0, 0);
      g.restore();
    }),
    settled,
  ]);
  await settled;
  card.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.035)", offset: 0.4 },
      { transform: "scale(1)" },
    ],
    { duration: 260, easing: "ease-in-out" },
  );
  await new Promise((r) => setTimeout(r, 60));
  old?.remove();
  f.cv.remove();
}

/* ---------- the celebration ---------- */

/** A whole flake R in radius, with these cuts, in paper of this tone; and its dark twin. */
function paintFlake(R, k, cuts, paper) {
  const wedge = paintWedge(R, k, cuts, paper),
    whole = (paint) => pic(R * 2.1, R * 2.1, R * 1.05, R * 1.05, k, paint),
    flake = whole((g) => {
      for (let i = 0; i < 6; i++)
        for (const m of [1, -1]) {
          g.save();
          g.rotate((i * TAU) / 6 - TAU / 4);
          g.scale(1, m);
          put(g, wedge, 0, 0);
          g.restore();
        }
      // Light from the left on every second fold.
      g.globalCompositeOperation = "source-atop";
      for (let i = 0; i < 12; i++) {
        const lean = Math.cos((i / 12) * TAU + 2.4) * (i % 2 ? 1 : -1);
        g.fillStyle =
          lean > 0
            ? `rgba(255,255,255,${0.32 * lean})`
            : `rgba(40,58,54,${-0.26 * lean})`;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, R * 1.05, (i / 12) * TAU, ((i + 1) / 12) * TAU);
        g.fill();
      }
    }),
    dark = whole((g) => {
      put(g, flake, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#20382f";
      g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
    });
  return { flake, dark, R };
}
/** A link of a paper chain, seen from the front or nearly from the side; s long. */
const paintLink = (s, k, c, front) =>
  pic(s * 1.3, s * 1.1, s * 0.65, s * 0.55, k, (g) => {
    const rx = s * 0.55,
      ry = front ? s * 0.42 : s * 0.13,
      wide = s * (front ? 0.13 : 0.2);
    g.lineWidth = wide;
    // The far half of the ring is in shade.
    for (const [a, b, q] of [
      [Math.PI, TAU, -0.35],
      [0, Math.PI, 0.08],
    ]) {
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, a - 0.05, b + 0.05);
      g.strokeStyle = lin(g, -rx, 0, rx, 0, [
        [0, tone(c, q - 0.25)],
        [0.3, tone(c, q + 0.35)],
        [0.6, tone(c, q)],
        [1, tone(c, q - 0.3)],
      ]);
      g.stroke();
    }
  });

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    papers = [
      "#f8f4ea",
      "#f8f4ea",
      "#dfe9e4",
      ...bands.flatMap((b) => [hexOf(tone(b, 0.12)), hexOf(tone(b, 0.55))]),
    ],
    sets = [CUTS, CUTS.slice(1), [CUTS[0], CUTS[3]], CUTS.slice(0, 3)],
    flakes = papers.flatMap((c, i) => [
      paintFlake(H * 0.098, k, sets[i % 4], c),
      paintFlake(H * 0.064, k, sets[(i + 2) % 4], c),
    ]);
  const N = Math.round(clamp(W / (H * 0.095), 12, 26)),
    threads = Array.from({ length: N }, (_, i) => {
      const x = ((i + 0.5) / N) * W + rnd(-0.012, 0.012) * W,
        // Long and short by turns, two on some of the threads.
        long = [0.86, 0.34, 0.62, 0.2, 0.74, 0.46][i % 6] + rnd(-0.05, 0.05);
      return {
        x,
        long: long * H,
        t0: Math.abs(i / (N - 1) - 0.5) * 420 + rnd(0, 120),
        ph: rnd(0, TAU),
        on: (long > 0.55 ? [1, 0.5] : [1]).map((q, j) => ({
          q,
          art: flakes[(i * 3 + j * 5) % flakes.length],
          a: rnd(0, TAU),
          va: rnd(1.4, 2.8) * pick([1, -1]),
        })),
      };
    });
  const s = H * 0.042,
    colours = [
      "#f4ecd6",
      bands[0],
      "#8fb3a2",
      "#f4ecd6",
      bands.at(-1),
      "#d3b06a",
    ],
    links = colours.map((c) => [true, false].map((v) => paintLink(s, k, c, v))),
    // Two swags one below the other, from the upper corners.
    swags = [
      { x0: -0.02, x1: 0.52, sag: 0.17, y: 0.02, t0: 0 },
      { x0: 0.48, x1: 1.02, sag: 0.17, y: 0.02, t0: 70 },
      { x0: 0.18, x1: 0.82, sag: 0.1, y: -0.01, t0: 150 },
    ].map((q) => {
      const run = Math.hypot((q.x1 - q.x0) * W, q.sag * H * 1.5);
      return { ...q, n: Math.round(run / (s * 0.92)), ph: rnd(0, TAU) };
    });
  const scraps = Array.from({ length: 60 }, () => ({
    x: rnd(0, W),
    y: rnd(-0.9, -0.02) * H,
    v: rnd(0.55, 0.95) * H,
    s: rnd(0.005, 0.012) * H,
    a: rnd(0, TAU),
    va: rnd(-4, 4),
    ph: rnd(0, TAU),
    c: pick(papers),
  }));
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const up = (1 - out) ** 2;
    for (const c of scraps) {
      c.ph += 6 * sec;
      c.a += c.va * sec;
      c.y += c.v * sec;
      c.x += Math.sin(c.ph) * H * 0.07 * sec;
      if (c.y < -c.s * 3 || c.y > H) continue;
      g.save();
      g.globalAlpha = out;
      g.translate(c.x, c.y);
      g.rotate(c.a);
      g.scale(1, Math.cos(c.ph * 1.4));
      g.fillStyle = c.c;
      g.beginPath();
      g.moveTo(-c.s, -c.s * 0.8);
      g.lineTo(c.s * 1.2, -c.s * 0.2);
      g.lineTo(-c.s * 0.3, c.s);
      g.fill();
      g.restore();
    }
    g.globalAlpha = 1 - up;
    for (const q of threads) {
      // Let down in one run, bobbing at the end of it; pulled up again at the last.
      const u = t - q.t0;
      if (u < 0) continue;
      const v = span(u, 0, 460),
        bob = 1 + 0.055 * Math.exp(-u / 420) * Math.sin(u / 62) * v,
        long = (easeOut(v) * bob - up * 1.25) * q.long,
        lean =
          Math.sin(t / 420 + q.ph) * 0.03 +
          Math.exp(-u / 500) * 0.05 * Math.sin(u / 130),
        dx = Math.sin(lean),
        dy = Math.cos(lean);
      if (long < 2) continue;
      g.strokeStyle = "rgba(244,236,214,.55)";
      g.lineWidth = Math.max(1, H * 0.0016);
      g.beginPath();
      g.moveTo(q.x, -4);
      g.lineTo(q.x + dx * long, dy * long);
      g.stroke();
      for (const p of q.on) {
        p.a += p.va * (1 + 2.2 * Math.exp(-u / 380)) * sec;
        const c = Math.cos(p.a),
          x = q.x + dx * long * p.q,
          y = dy * long * p.q + p.art.R * 0.9,
          sx = Math.abs(c) < 0.05 ? 0.05 : c;
        putAt(g, p.art.flake, x, y, { a: -lean, sx, sy: 1 });
        // Turned away from the light it goes dark.
        putAt(g, p.art.dark, x, y, {
          a: -lean,
          sx,
          sy: 1,
          o: 0.42 * (1 - Math.abs(c)) + (c < 0 ? 0.14 : 0),
        });
      }
    }
    for (const q of swags) {
      const u = t - q.t0;
      if (u < 0) continue;
      const drop = easeBack(span(u, 0, 480)) - up * 1.3,
        sway = 1 + 0.06 * Math.exp(-u / 600) * Math.sin(u / 80);
      let last = null;
      for (let i = 0; i <= q.n; i++) {
        const v = i / q.n,
          x =
            lerp(q.x0, q.x1, v) * W +
            Math.sin(t / 380 + q.ph + v * 4) * H * 0.004,
          y =
            (q.y - 0.32 * (1 - drop) + 4 * v * (1 - v) * q.sag * drop * sway) *
              H +
            Math.sin(t / 300 + v * 9 + q.ph) * H * 0.003;
        if (last)
          putAt(
            g,
            links[i % links.length][i % 2],
            (x + last[0]) / 2,
            (y + last[1]) / 2,
            { a: Math.atan2(y - last[1], x - last[0]) },
          );
        last = [x, y];
      }
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 140 };
