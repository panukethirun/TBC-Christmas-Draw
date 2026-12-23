// After the glass jar: the hand lets go of the paper, which billows to the centre and opens
// its last two folds on the way. For the colour a tin comes over and pours glossy paint in the
// band colour along its top: it runs down over the paper, leaves the figures bare and levels
// into the card. The celebration is a row of jars throwing up folded slips.
import { clamp, easeInOut, easeOut, pick, put, rnd, TAU } from "../paintKit.js";
import { paintJarBack, paintJarFront, paintNote, THUMB_MS } from "./jar.js";
import {
  disc,
  easeBack,
  groundShadow,
  INK,
  lerp,
  lin,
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
  party,
  settle,
  tone,
  travel,
} from "./revealKit.js";

/**
 * The figures of a card's number as a picture that lies exactly over them, its origin in the
 * middle of the number's box, in the ink of the finished card unless told otherwise.
 */
export function paintFigures(number, k, ink = "#fff4dc", shaded = true) {
  const at = number.getBoundingClientRect(),
    q = at.width / number.offsetWidth || 1,
    em = parseFloat(getComputedStyle(number).fontSize),
    w = number.offsetWidth,
    h = number.offsetHeight,
    walk = document.createTreeWalker(number, NodeFilter.SHOW_TEXT),
    range = document.createRange(),
    spots = [];
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    [...n.data].forEach((ch, i) => {
      if (!ch.trim()) return;
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      const b = range.getBoundingClientRect();
      spots.push([
        ch,
        ((b.left + b.right) / 2 - at.left) / q - w / 2 - em * 0.0075,
        (b.top - at.top) / q - h / 2,
      ]);
    });
  return pic(w, h, w / 2, h / 2, k, (g) => {
    g.font = `800 ${em}px Manrope, sans-serif`;
    g.textAlign = "center";
    g.fillStyle = ink;
    if (shaded) {
      g.shadowColor = "#0000004d";
      g.shadowBlur = 0.05 * em * k;
      g.shadowOffsetY = 0.025 * em * k;
    }
    const up = g.measureText("0").fontBoundingBoxAscent;
    for (const [ch, x, y] of spots) g.fillText(ch, x, y + up);
  });
}

/**
 * Lets a field draw in the pixels of the scene's stage while its card is on its way: the
 * returned call sets that up for one frame. Ask for it before the card starts to move.
 */
export function onStage({ card, number, scene }, f) {
  const cb = card.getBoundingClientRect(),
    sb = scene.getBoundingClientRect(),
    q = cb.width / card.offsetWidth || 1,
    [ox, oy] = getComputedStyle(card)
      .transformOrigin.split(" ")
      .map(parseFloat),
    cx = number.offsetLeft + f.w / 2,
    cy = number.offsetTop + f.h / 2;
  return () => {
    const {
      a,
      b,
      c,
      d,
      e,
      f: y,
    } = new DOMMatrix(getComputedStyle(card).transform).inverse();
    f.g.translate(ox - cx, oy - cy);
    f.g.transform(a, b, c, d, e, y);
    f.g.translate((sb.left - cb.left) / q - ox, (sb.top - cb.top) / q - oy);
  };
}

/* ---------- the paper ---------- */

/**
 * The paper on a card. note is the scene's own picture of it, `wide` by `high` of the card's
 * pixels. draw(open, wave, t): open 0 is the paper as the hand held it, 1 all of the card.
 */
function paperOn(f, note, wide, high) {
  const { g, w, h, em, corner, k } = f,
    flap = (h - high) / 2 + 1,
    strip = pic(w, flap, w / 2, 0, k, (q) => {
      q.fillStyle = lin(q, -w / 2, 0, w / 2, 0, [
        [0, "#fdf6e6"],
        [1, "#efe5cd"],
      ]);
      q.fillRect(-w / 2, 0, w, flap);
      q.fillStyle = lin(q, 0, 0, 0, flap * 0.5, [
        [0, "rgba(128,108,74,.4)"],
        [1, "rgba(128,108,74,0)"],
      ]);
      q.fillRect(-w / 2, 0, w, flap);
    }),
    shade = pic(w * 1.3, h * 1.5, w * 0.65, h * 0.75, 0.5, (q) => {
      q.filter = `blur(${em * 0.05}px)`;
      q.fillStyle = "rgba(4,20,15,.55)";
      q.fillRect(-w / 2, -h / 2, w, h);
    }),
    N = 26;
  return (open, wave = 0, t = 0) => {
    const W = lerp(wide, w, open),
      // The two last folds come round from behind.
      out = clamp(-Math.cos(Math.PI * open), 0, 1) * flap,
      H = high + out * 2,
      dy = (x) => Math.sin(x * 5.2 - t / 62) * wave * em;
    putAt(g, shade, em * 0.04 * (1 - open * 0.6), em * lerp(0.07, 0.05, open), {
      sx: W / w,
      sy: H / h,
      o: 0.9,
    });
    g.save();
    cardPath(g, W, H, corner * smooth(open), wave * em * 1.1);
    g.clip();
    for (let i = 0; i < N; i++) {
      const x = -W / 2 + (i / N) * W,
        step = W / N,
        y = dy(i / N);
      const cut = (s, top, tall, flip) => {
        const sw = s.cv.width / N;
        g.save();
        g.translate(0, y + top);
        if (flip) g.scale(1, -1);
        g.drawImage(s.cv, i * sw, 0, sw, s.cv.height, x, 0, step + 0.7, tall);
        g.restore();
      };
      cut(note, -high / 2, high);
      if (out > 0.5) {
        cut(strip, high / 2 - 0.5, out + 0.5);
        cut(strip, -high / 2 + 0.5, out + 0.5, true);
      }
    }
    if (wave > 0.001) {
      g.fillStyle = lin(
        g,
        -W / 2,
        0,
        W / 2,
        0,
        Array.from({ length: 14 }, (_, i) => {
          const lean = Math.cos((i / 13) * 5.2 - t / 62) * wave * 9;
          return [
            i / 13,
            lean > 0
              ? `rgba(255,255,255,${Math.min(0.5, lean)})`
              : `rgba(96,76,40,${Math.min(0.4, -lean * 0.8)})`,
          ];
        }),
      );
      g.fillRect(-W / 2, -H, W, H * 2);
    }
    if (out > 0.5 && open < 1) {
      g.fillStyle = `rgba(70,54,24,${0.34 * (1 - out / flap)})`;
      g.fillRect(-W / 2, high / 2, W, out);
      g.fillRect(-W / 2, -high / 2 - out, W, out);
    }
    g.restore();
  };
}

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  if (!rv) return void travel(o);
  const f = field(card, number, { pad: 0.7 }),
    top = field(card, number, { pad: 0.7, front: true }),
    // The number is a little larger on the card than on the paper in the scene.
    z = f.em / rv.fs,
    paper = paperOn(f, rv.paper, rv.w * z, rv.h * z),
    hold = onStage(o, top);
  travel(o, { peak: 1.1, up: 0.1, turn: -2.2, at: 0.6 });
  rv.gone = true;
  f.cv.rig = { paper };
  const step = (t) => {
    f.wipe();
    const go = span(t, 60, ms * 0.8);
    paper(
      easeInOut(span(t, ms * 0.24, ms * 0.72)),
      Math.sin(Math.PI * go) * 0.034,
      t,
    );
    if (t > THUMB_MS) return void top.cv.remove();
    top.wipe();
    hold();
    rv.thumb?.(top.g);
  };
  step(0);
  frames(f.cv, ms, step);
}
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }],
    { duration: ms * 0.88, fill: "forwards" },
  );

/* ---------- the paint ---------- */

const TIN = 0.8; // the size of the tin, in em, where there is room for it
/** The tin, standing, about the middle of its mouth: s wide. */
const paintTin = (s, k, band) =>
  pic(s * 1.3, s * 1.8, s * 0.65, s * 0.6, k, (g) => {
    const r = s / 2,
      e = s * 0.115,
      tall = s * 0.92;
    const body = (y0, y1, grow = 0) => {
      g.beginPath();
      g.ellipse(0, y1, r + grow, e, 0, 0, Math.PI);
      g.lineTo(-r - grow, y0);
      g.ellipse(0, y0, r + grow, e, 0, Math.PI, 0, true);
      g.closePath();
    };
    const steel = lin(g, -r, 0, r, 0, [
      [0, "#59625f"],
      [0.1, "#a9b3ae"],
      [0.24, "#f2f5f1"],
      [0.36, "#c3ccc7"],
      [0.62, "#8b9692"],
      [0.86, "#5b6562"],
      [1, "#99a39e"],
    ]);
    // The handle hangs down behind the lip.
    g.strokeStyle = "#7d8783";
    g.lineWidth = s * 0.028;
    g.beginPath();
    g.ellipse(0, s * 0.08, r * 1.06, s * 0.5, 0, Math.PI, TAU);
    g.stroke();
    body(0, tall);
    g.fillStyle = steel;
    g.fill();
    // Its paper label: cream, a star of the paint on it.
    body(s * 0.2, tall - s * 0.12, 0.5);
    g.save();
    g.clip();
    g.fillStyle = lin(g, -r, 0, r, 0, [
      [0, "#a2977a"],
      [0.24, "#fff8e6"],
      [0.5, "#f1e6cb"],
      [1, "#a19474"],
    ]);
    g.fillRect(-r - 1, 0, s + 2, tall);
    for (const y of [s * 0.27, tall - s * 0.19]) {
      g.strokeStyle = tone(band, -0.12);
      g.lineWidth = s * 0.035;
      g.beginPath();
      g.ellipse(0, y, r, e, 0, 0, Math.PI);
      g.stroke();
    }
    g.fillStyle = band;
    starPath(g, 0, s * 0.63, s * 0.17);
    g.fill();
    g.fillStyle = lin(g, -r, 0, r, 0, [
      [0, "rgba(40,28,8,.35)"],
      [0.25, "rgba(255,255,255,.25)"],
      [0.5, "rgba(40,28,8,0)"],
      [1, "rgba(40,28,8,.45)"],
    ]);
    g.fillRect(-r - 1, 0, s + 2, tall);
    g.restore();
    // The rolled rims.
    for (const [y, w] of [
      [tall, 0.03],
      [0, 0.05],
    ]) {
      g.strokeStyle = steel;
      g.lineWidth = s * w;
      g.beginPath();
      g.ellipse(0, y, r, e, 0, 0, y ? Math.PI : TAU);
      g.stroke();
    }
    // Paint to the brim.
    disc(g, 0, 0, r * 0.93, e * 0.82);
    g.fillStyle = lin(g, -r, 0, r, 0, [
      [0, tone(band, -0.3)],
      [0.4, band],
      [1, tone(band, -0.16)],
    ]);
    g.fill();
    g.fillStyle = tone(band, 0.62, 0.9);
    disc(g, -r * 0.3, -e * 0.24, r * 0.36, e * 0.18, -0.06);
    g.fill();
    // A run down its side from the last time.
    g.fillStyle = band;
    g.beginPath();
    g.moveTo(r * 0.5, e * 0.7);
    g.quadraticCurveTo(r * 0.56, s * 0.3, r * 0.6, s * 0.34);
    g.arc(r * 0.65, s * 0.34, r * 0.06, Math.PI, 0, true);
    g.quadraticCurveTo(r * 0.74, s * 0.24, r * 0.82, e * 0.45);
    g.fill();
  });
const starPath = (g, x, y, r, a = -TAU / 4) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const q = a + (i / 10) * TAU,
      d = i % 2 ? r * 0.46 : r;
    g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d);
  }
  g.closePath();
};

const COME = 200, // the tin is over the paper
  POUR = 440, // it has gone along the top
  RUN = 510, // a run of paint is down
  LEVEL = 170; // and lies flat
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig),
    f = field(card, number, { pad: { l: 1.5, r: 1.5, t: 1.6, b: 0.9 } }),
    { g, w, h, em, corner, k } = f;
  // Over the number, under the finished card.
  f.cv.style.zIndex = 0;
  let paper = null;
  if (!old) {
    const low = h * 0.8,
      art = paintNote(w, low, em * 3.1, k),
      draw = paperOn(f, art, w, low),
      written = paintFigures(number, k, INK, false);
    paper = () => {
      draw(1);
      put(g, written, 0, 0);
    };
  }
  // The tin has to fit between the card and the top of the stage.
  const cb = card.getBoundingClientRect(),
    stage = card.closest(".draw-display"),
    room = stage
      ? ((cb.top - stage.getBoundingClientRect().top) * card.offsetWidth) /
        cb.width
      : em,
    s = Math.min(em * TIN, Math.max(room / 1.22, em * 0.42)),
    tin = paintTin(s, k, band),
    figures = paintFigures(number, k),
    light = tone(band, 0.55),
    deep = tone(band, -0.42),
    from = -w / 2 + em * 0.1,
    to = w / 2 - em * 0.1,
    END = COME + POUR + RUN + 60;
  // Where the paint comes down, and how much of it.
  const spout = (t) =>
      lerp(from, to, easeInOut(span(t, COME, COME + POUR)) * 0.94 + 0.03),
    flow = (t) =>
      smooth(span(t, COME - 40, COME + 50)) *
      (1 - smooth(span(t, COME + POUR - 30, COME + POUR + 90)));
  const runs = [];
  for (let x = -w / 2 + em * 0.06; x < w / 2; x += em * rnd(0.17, 0.31)) {
    let t0 = COME;
    while (spout(t0) < x && t0 < COME + POUR) t0 += 8;
    runs.push({
      x,
      t0: t0 + rnd(-40, 20),
      ms: RUN * rnd(0.74, 1),
      wide: em * rnd(0.15, 0.27),
    });
  }
  const N = 110,
    soft = em * 0.05,
    frontAt = (x, t) => {
      let sum = 0;
      const add = (y) => {
        if (y > 0) sum += Math.exp(Math.min(40, y / soft)) - 1;
      };
      for (const r of runs) {
        const u = span(t, r.t0, r.t0 + r.ms),
          d = Math.abs(x - r.x) / (r.wide * (0.6 + 0.6 * u));
        if (u && d < 1) add((h + em * 0.12) * u ** 1.5 * (1 - d * d) ** 0.4);
      }
      // Between the runs it follows a little later.
      let t0 = COME + POUR * span(x, from, to);
      add((h + em * 0.16) * span(t, t0 + 30, t0 + RUN + 60) ** 2.1);
      return Math.max(0, soft * Math.log(1 + sum));
    };
  // Streaks of light and shade in the wet paint.
  const wet = pic(w, h * 1.6, w / 2, h * 0.8, 1, (q) => {
    q.filter = `blur(${em * 0.022}px)`;
    q.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      const x = rnd(-w / 2, w / 2),
        y = rnd(-h * 0.8, h * 0.5),
        l = rnd(0.2, 0.7) * h;
      q.strokeStyle = tone(band, i % 2 ? 0.4 : -0.3, rnd(0.12, 0.34));
      q.lineWidth = em * rnd(0.012, 0.05);
      q.beginPath();
      q.moveTo(x, y);
      q.quadraticCurveTo(
        x + rnd(-0.06, 0.06) * em,
        y + l / 2,
        x + rnd(-0.03, 0.03) * em,
        y + l,
      );
      q.stroke();
    }
  });
  const drops = [];
  let owed = 0;
  const splash = (x, y, vx, vy, r) =>
    drops.push({ x, y, vx, vy, r, age: 0, life: rnd(320, 520) });
  const falls = Array.from({ length: 6 }, (_, i) => {
    const r = runs[Math.floor(((i + 0.5) / 6) * runs.length)];
    return { x: r.x, t: r.t0 + r.ms * 0.98, r: em * rnd(0.026, 0.042) };
  });

  const ys = new Float32Array(N + 1);
  const settled = new Promise((r) => setTimeout(r, END)).then(() =>
    settle(layer, LEVEL),
  );
  await Promise.race([
    frames(f.cv, END + LEVEL + 40, (t, dt, sec) => {
      f.wipe();
      if (paper) {
        g.globalAlpha = span(t, 0, 120);
        paper();
        g.globalAlpha = 1;
      }
      for (let i = 0; i <= N; i++) ys[i] = frontAt(-w / 2 + (i / N) * w, t);
      // Covered: its pale edge must not show round the card's.
      if (old && t >= END) old.style.opacity = 0;
      const level = smooth(span(t, END - 170, END + 40)),
        x = spout(t),
        q = flow(t);
      const edge = (dy) => {
        g.beginPath();
        let on = false;
        for (let i = 0; i <= N; i++) {
          if (ys[i] < em * 0.04) {
            on = false;
            continue;
          }
          const px = -w / 2 + (i / N) * w,
            py = -h / 2 + ys[i] + dy;
          if (on) g.lineTo(px, py);
          else g.moveTo(px, py);
          on = true;
        }
      };
      if (t > COME - 40) {
        g.save();
        cardPath(g, w, h, corner);
        g.clip();
        // The shade of its thick edge on the paper.
        g.lineJoin = g.lineCap = "round";
        for (const [dy, wide, o] of [
          [0.05, 0.12, 0.12],
          [0.035, 0.07, 0.16],
        ]) {
          edge(em * dy);
          g.strokeStyle = `rgba(50,30,6,${o})`;
          g.lineWidth = em * wide;
          g.stroke();
        }
        g.beginPath();
        g.moveTo(-w / 2, -h);
        for (let i = 0; i <= N; i++)
          g.lineTo(-w / 2 + (i / N) * w, -h / 2 + ys[i] - (ys[i] ? 0 : em));
        g.lineTo(w / 2, -h);
        g.closePath();
        g.fillStyle = band;
        g.fill();
        g.clip();
        // It carries its streaks down with it until it lies level.
        const slide = (1 - (1 - span(t, COME, END)) ** 2) * h * 0.5;
        putAt(g, wet, 0, -h * 0.3 + slide, { o: 0.95 * (1 - level) });
        for (const [dy, wide, c, o] of [
          [0, 0.2, deep, 0.16],
          [0, 0.11, deep, 0.24],
          [-0.052, 0.05, light, 0.5],
          [-0.05, 0.02, "#fffaf0", 0.75],
          [0, 0.018, deep, 0.6],
        ]) {
          edge(em * dy);
          g.globalAlpha = o * (1 - level);
          g.strokeStyle = c;
          g.lineWidth = em * wide;
          g.stroke();
        }
        g.globalAlpha = 1;
        // The window of the room, mirrored in it.
        const shine = Math.sin(Math.PI * span(t, COME + 120, END + 60));
        if (shine > 0) {
          const sx = lerp(-w * 0.5, w * 0.55, span(t, COME + 120, END + 60));
          g.fillStyle = "#fffaf0";
          for (const [dx, wide, o] of [
            [0, 0.34, 0.17],
            [0.44, 0.09, 0.13],
          ]) {
            g.globalAlpha = o * shine;
            poly(g, [
              [sx + (dx + 0.35) * em, -h / 2],
              [sx + (dx + 0.35 + wide) * em, -h / 2],
              [sx + (dx + wide - 0.35) * em, h / 2],
              [sx + (dx - 0.35) * em, h / 2],
            ]);
            g.fill();
          }
          g.globalAlpha = 1;
        }
        // The figures stay clean of it.
        put(g, figures, 0, 0);
        g.restore();
      }

      // What runs over the lower edge lets go in drops.
      for (const d of falls) {
        const a = t - d.t;
        if (a < 0 || a > 520) continue;
        const grow = easeOut(span(a, 0, 150)),
          fall = span(a, 150, 520),
          y = h / 2 + d.r * 1.3 * grow + em * 0.85 * fall * fall,
          r = d.r * (0.4 + 0.6 * grow);
        g.globalAlpha = 1 - fall ** 3;
        g.fillStyle = band;
        g.beginPath();
        g.moveTo(d.x, y - r * lerp(2.6, 3.4, fall));
        g.quadraticCurveTo(d.x + r, y - r * 0.9, d.x + r, y);
        g.arc(d.x, y, r, 0, Math.PI);
        g.quadraticCurveTo(
          d.x - r,
          y - r * 0.9,
          d.x,
          y - r * lerp(2.6, 3.4, fall),
        );
        g.fill();
        g.globalAlpha = 1;
      }

      // The tin: over from the left, along, and up again.
      const come = easeOut(span(t, 0, COME)),
        go = span(t, COME + POUR + 20, COME + POUR + 400) ** 2,
        tip =
          lerp(0.15, 1.92, easeInOut(span(t, 60, COME + 30))) -
          1.5 * easeInOut(span(t, COME + POUR, COME + POUR + 260)),
        // Its lip, where the paint leaves it.
        lx = x + lerp(-0.9 * em, 0, come) + go * em * 0.5,
        ly = -h / 2 - s * (0.36 + 0.95 * (1 - come) + 1.9 * go),
        // The mouth's middle, from the lip back along the tilted rim.
        mx = lx - Math.cos(tip) * s * 0.5,
        my = ly - Math.sin(tip) * s * 0.5;
      if (q > 0) {
        const y1 = -h / 2 + em * 0.05,
          fat = s * 0.13 * q,
          sway = Math.sin(t / 40) * em * 0.012,
          reach = lerp(ly, y1, smooth(span(t, COME - 50, COME + 20))),
          tail = lerp(ly, y1, span(t, COME + POUR + 10, COME + POUR + 90));
        g.beginPath();
        g.moveTo(lx - fat * 0.9, tail - em * 0.02);
        g.bezierCurveTo(
          lx + fat * 0.5,
          tail - em * 0.05,
          x + sway - fat * 0.5,
          lerp(tail, reach, 0.5),
          x - fat * 0.7,
          reach,
        );
        g.lineTo(x + fat * 0.7, reach);
        g.bezierCurveTo(
          x + sway + fat * 0.6,
          lerp(tail, reach, 0.5),
          lx + fat * 1.3,
          tail,
          lx + fat * 0.9,
          tail - em * 0.03,
        );
        g.closePath();
        g.fillStyle = lin(g, x - fat, 0, x + fat, 0, [
          [0, deep],
          [0.25, band],
          [0.45, light],
          [0.6, band],
          [1, deep],
        ]);
        g.fill();
        // Where it lands it heaps up and spatters.
        if (reach === y1 && tail < y1) {
          g.fillStyle = band;
          disc(g, x, y1, fat * 2, em * 0.05);
          g.fill();
          g.fillStyle = light;
          disc(g, x - fat * 0.3, y1 - em * 0.012, fat * 0.9, em * 0.014);
          g.fill();
          for (owed += dt; owed > 0; owed -= 26)
            splash(
              x + rnd(-1, 1) * fat,
              y1,
              rnd(-1.1, 1.1) * em,
              rnd(-1.5, -0.6) * em,
              em * rnd(0.01, 0.026),
            );
        }
      }
      if (go < 1)
        putAt(g, tin, mx, my, {
          a: tip,
          o: Math.min(span(t, 0, 90), 1 - span(go, 0.55, 1)),
        });
      g.fillStyle = band;
      for (const d of drops) {
        d.age += dt;
        if (d.age > d.life) continue;
        d.vy += em * 6 * sec;
        d.x += d.vx * sec;
        d.y += d.vy * sec;
        g.globalAlpha = 1 - (d.age / d.life) ** 3;
        disc(g, d.x, d.y, d.r);
        g.fill();
      }
      g.globalAlpha = 1;
    }),
    settled,
  ]);
  await settled;
  old?.remove();
  f.cv.remove();
}

/* ---------- the celebration ---------- */

/** One leaf of a slip, its fold along x = 0: s tall, a small sign on its inside. */
const paintLeaf = (s, k, base, sign, ink) =>
  pic(s * 0.86, s * 1.1, s * 0.03, s * 0.55, k, (g) => {
    const w = s * 0.8;
    poly(g, [
      [0, -s / 2],
      [w, -s * 0.485],
      [w, s * 0.485],
      [0, s / 2],
    ]);
    g.fillStyle = lin(g, 0, 0, w, 0, [
      [0, tone(base, -0.16)],
      [0.2, tone(base, 0.12)],
      [1, base],
    ]);
    g.fill();
    g.strokeStyle = tone(base, -0.4, 0.6);
    g.lineWidth = Math.max(0.6, s * 0.012);
    g.stroke();
    g.strokeStyle = g.fillStyle = ink;
    if (sign === "star") {
      starPath(g, w * 0.5, 0, s * 0.2);
      g.fill();
    } else if (sign === "tree") {
      for (const [y, r] of [
        [-0.08, 0.13],
        [0.04, 0.18],
        [0.17, 0.23],
      ]) {
        poly(g, [
          [w * 0.5, (y - 0.17) * s],
          [w * 0.5 + r * s, y * s],
          [w * 0.5 - r * s, y * s],
        ]);
        g.fill();
      }
      g.fillRect(w * 0.47, s * 0.17, w * 0.06, s * 0.07);
    } else {
      // Lines of writing.
      g.lineWidth = s * 0.03;
      g.globalAlpha = 0.45;
      g.beginPath();
      for (const [y, l] of [
        [-0.2, 0.62],
        [-0.05, 0.68],
        [0.1, 0.5],
      ]) {
        g.moveTo(w * 0.16, y * s);
        g.lineTo(w * (0.16 + l), y * s);
      }
      g.stroke();
    }
  });

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    S = H * 0.058,
    papers = [
      ["#f8f1dd", INK],
      ["#efe3c4", "#8a6a30"],
      ["#e2ead9", INK],
      ...bands.flatMap((b) => [
        [b, "#fff4dc"],
        [hexOf(tone(b, 0.45)), INK],
      ]),
    ],
    art = papers.map(([base, ink], i) =>
      ["star", "lines", "tree"]
        .slice(i % 2, (i % 2) + 2)
        .map((sign) => paintLeaf(S, k, base, sign, ink)),
    );
  // The jars, in two sizes, standing along the foot of the stage.
  const J = H * 0.078,
    deep = J * 1.9,
    back = paintJarBack(J, deep, k),
    front = paintJarFront(J, deep, k),
    shade = groundShadow(J * 1.5, J * 0.3, 1, 0.6),
    heap = pic(J * 2, deep, J, 0, k, (q) => {
      for (let i = 0; i < 26; i++) {
        const row = Math.floor(i / 6);
        putAt(
          q,
          pick(pick(art)),
          (((i % 6) + 0.5) / 6 - 0.5) * J * 1.5 + rnd(-0.1, 0.1) * J,
          deep - J * (0.22 + row * 0.2),
          { a: rnd(-2, 2), sx: 0.62 },
        );
      }
    }),
    jars = [0.09, 0.27, 0.5, 0.73, 0.91].map((x, i) => ({
      x: x * W,
      z: i % 2 ? 0.86 : 1.08,
      t0: Math.abs(i - 2) * 70,
      kick: 0,
      n: 0,
    }));
  const slips = [];
  const shoot = (j) => {
    const up = rnd(1.5, 3.5) * H,
      side = rnd(-0.75, 0.75) - (j.x / W - 0.5) * 0.7;
    slips.push({
      leaf: pick(art),
      x: j.x + rnd(-0.3, 0.3) * J,
      y: H * 0.98 - deep * j.z * 0.9,
      vx: side * H,
      vy: -up,
      a: rnd(0, TAU),
      va: rnd(-5, 5),
      ph: rnd(0, TAU),
      vp: rnd(7, 13),
      z: rnd(0.75, 1.3),
      open: 0,
    });
  };
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalAlpha = out;
    const jar = (j, i) => {
      const y =
        H * 0.975 +
        (1 - easeBack(span(t, j.t0, j.t0 + 300))) * deep * 1.5 +
        (1 - out) * deep * 1.2;
      j.kick *= Math.exp(-9 * sec);
      g.save();
      g.translate(j.x, y);
      g.rotate(Math.sin(t / 60 + i * 2) * 0.05 * j.kick);
      g.scale(j.z * (1 + 0.05 * j.kick), j.z * (1 - 0.06 * j.kick));
      g.translate(0, -deep);
      return () => g.restore();
    };
    jars.forEach((j, i) => {
      const done = jar(j, i);
      put(g, shade, 0, deep + J * 0.04);
      put(g, back, 0, 0);
      g.save();
      const left = 1 - 0.55 * span(t, 300, 1400);
      g.translate(0, deep * (1 - left) * 0.3);
      put(g, heap, 0, 0);
      g.restore();
      done();
      // Puff after puff, each jar in its own time.
      if (t > j.t0 + 200 + j.n * 150 && j.n < 8) {
        j.n++;
        j.kick = 1;
        for (let q = 0; q < 4; q++) shoot(j);
      }
    });
    for (const s of slips) {
      // Up like a shot, then down on the air, opening and closing.
      const drag = Math.exp(-(s.vy < 0 ? 1.9 : 3.4) * sec);
      s.vx *= drag;
      s.vy = s.vy * drag + H * 1.55 * sec;
      s.ph += s.vp * sec;
      s.x += (s.vx + Math.sin(s.ph * 0.5) * H * 0.09) * sec;
      s.y += s.vy * sec;
      s.a += s.va * sec;
      s.va *= Math.exp(-1.2 * sec);
      if (s.y > H * 1.1) continue;
      s.open = Math.min(1, s.open + sec * 3);
      const flap = lerp(0.18, 0.72 + 0.28 * Math.sin(s.ph), s.open);
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.a);
      g.scale(s.z, s.z);
      putAt(g, s.leaf[1], 0, 0, { sx: -flap, sy: 1 });
      putAt(g, s.leaf[0], 0, 0, { sx: lerp(0.3, 1, flap), sy: 1 });
      g.restore();
    }
    jars.forEach((j, i) => {
      const done = jar({ ...j }, i);
      put(g, front, 0, 0);
      done();
    });
  });
}
/** "rgba(r,g,b,a)" as a hex colour. */
export const hexOf = (c) =>
  `#${c
    .match(/\d+/g)
    .slice(0, 3)
    .map((v) => (+v).toString(16).padStart(2, "0"))
    .join("")}`;

export const reveal = { carry, exit, color, cheer, gap: 140 };
