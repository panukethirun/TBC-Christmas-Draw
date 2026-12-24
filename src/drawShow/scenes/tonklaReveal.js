// After Tonkla's drawing: the number comes to the centre as he jumps off the stage. For the
// colour he comes back riding a crayon of the band colour, which scribbles to and fro over the
// card, past its edges too, until it is full. In the celebration he walks in, turns to
// us and dances beside the card, and doodles pop up all round, coloured in with the same crayon.
import { easeInOut, easeOut, pick, rnd, sheet, TAU } from "../paintKit.js";
import { easeBack, lerp, smooth, span } from "./kit.js";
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
import { rough } from "./tonkla.js";
import {
  crayon,
  doodle,
  drawSticker,
  hatch,
  PAPER,
  tonkla,
  turntable,
} from "./tonklaPuppet.js";
import { dancer } from "./tonklaMoves.js";
import { walker } from "./tonklaWalk.js";

function carry(o) {
  const rv = o.finals[0]?.rv;
  if (rv) rv.go = true;
  travel(o, { peak: 1.12, up: 0.07, turn: -2.5 });
}
const exit = (scene, ms) =>
  scene.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }],
    { duration: ms, fill: "forwards" },
  );

const waxOf = (band) => [band, tone(band, -0.22), PAPER];

const START = 150,
  FULL = 930, // the last stroke is down
  END = 1240;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: 0.95 }),
    { g, w, h, em, corner, k } = f,
    top = field(card, number, {
      pad: { l: 1.3, r: 1.5, t: 2, b: 0.5 },
      front: true,
    });
  // To and fro on a slant from the left to the right, a little past the edges.
  const N = 15,
    slant = h * 0.3,
    pts = Array.from({ length: N + 1 }, (_, i) => [
      lerp(-w / 2 - slant * 0.35, w / 2 + slant * 0.35, i / N) +
        (i % 2 ? slant : -slant) / 2,
      (i % 2 ? -1 : 1) * (h / 2 + em * rnd(-0.02, 0.07)),
    ]);
  const at = (q) => {
    const p = q * N,
      i = Math.min(N - 1, Math.floor(p)),
      e = smooth(p - i);
    return [
      lerp(pts[i][0], pts[i + 1][0], e),
      lerp(pts[i][1], pts[i + 1][1], e),
      i,
    ];
  };
  const M = em * 0.95,
    size = [w + M * 2, h + M * 2],
    wax = sheet(...size, k),
    mask = sheet(...size, k);
  wax.g.translate(size[0] / 2, size[1] / 2);
  wax.g.fillStyle = band;
  wax.g.fillRect(-size[0] / 2, -size[1] / 2, ...size);
  hatch(
    wax.g,
    -size[0] / 2,
    -size[1] / 2,
    ...size,
    tone(band, -0.1),
    em * 0.09,
  );
  rough(wax.g, -size[0] / 2, -size[1] / 2, ...size, em * 0.02, 1500);
  mask.g.translate(size[0] / 2, size[1] / 2);
  const stick = crayon(em * 1.02, em * 0.22, k, waxOf(band)),
    boy = tonkla(em * 0.98, k, ["front"]);
  let shown;
  await frames(f.cv, END, (t) => {
    f.wipe();
    top.wipe();
    const q = span(t, START, FULL),
      [x, y, i] = at(q),
      flat = smooth(span(t, FULL - 60, FULL + 170));
    if (q > 0) {
      const m = mask.g;
      m.globalCompositeOperation = "source-over";
      m.clearRect(-size[0] / 2 - 2, -size[1] / 2 - 2, size[0] + 4, size[1] + 4);
      m.lineWidth = em * 0.4;
      m.lineCap = m.lineJoin = "round";
      m.beginPath();
      for (let j = 0; j <= i; j++) m.lineTo(...pts[j]);
      m.lineTo(x, y);
      m.stroke();
      m.globalCompositeOperation = "source-in";
      m.drawImage(wax.cv, -size[0] / 2, -size[1] / 2, ...size);
      // Past the edges the strokes go again as the card gets its shape.
      const lay = () =>
        g.drawImage(mask.cv, -size[0] / 2, -size[1] / 2, ...size);
      g.save();
      g.globalAlpha = 1 - flat;
      lay();
      g.restore();
      g.save();
      cardPath(g, w, h, corner);
      g.clip();
      lay();
      g.restore();
      if (flat > 0) {
        g.save();
        g.globalAlpha = flat;
        g.shadowColor = "rgba(6,31,26,.42)";
        g.shadowBlur = em * 0.16 * k;
        g.shadowOffsetY = em * 0.06 * k;
        cardPath(g, w, h, corner);
        g.fillStyle = band;
        g.fill();
        g.restore();
      }
    }
    // Down onto the card, over it, and up and away.
    const come = 1 - easeOut(span(t, 0, START)),
      leave = span(t, FULL, FULL + 260),
      o = Math.min(1, span(t, 0, 60) * 1) * (1 - span(leave, 0.6, 1)),
      X = x - come * em * 1.1 + leave * em * 1.3,
      Y = y - come * em * 1.7 - Math.sin(leave * 1.9) * em * 1.2,
      sway = q > 0 && q < 1 ? Math.sin(q * N * Math.PI) : 0,
      a = 0.92 + sway * 0.13 + leave * 1.2,
      tg = top.g;
    if (o > 0) {
      tg.save();
      tg.globalAlpha = o;
      tg.translate(X, Y);
      tg.rotate(a);
      drawSticker(tg, stick, 0, 0);
      // He sits on its end and holds on, thrown about at every turn.
      tg.translate(0, -em * 0.76);
      tg.rotate(-a * 0.86);
      boy.draw(tg, 0, em * 0.27, {
        face: "laugh",
        armL: 2.2 + sway * 0.5,
        armR: -2.2 + sway * 0.5,
        legL: 0.55 - sway * 0.25,
        legR: -0.55 - sway * 0.25,
        lean: -sway * 0.12,
        nod: sway * 0.1,
      });
      tg.restore();
    }
    if (!shown && t > FULL + 110) shown = settle(layer, 180);
  });
  f.cv.remove();
  top.cv.remove();
  await shown;
}

/* ---------- the celebration ---------- */

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    left = Math.min(...cards.map((c) => c.x - c.w / 2)),
    right = Math.max(...cards.map((c) => c.x + c.w / 2)),
    room = Math.max(H * 0.3, Math.min(left, W - right)),
    tall = Math.min(H * 0.7, room * 1.35),
    dance = dancer(tall, k),
    round = turntable(tall, k),
    walk = walker(tall, k, ["side"]),
    GROUND = H * 0.95,
    X = room * 0.52,
    cols = [...bands, "#5f9278", "#a04a50", "#7f9fb0"],
    colOf = (i) => cols[i % cols.length],
    pal = doodle("snowman", tall * 0.72, k, null, 2.3);
  // Doodles round the edges, away from the card and from the two at its sides.
  const spots = [
    ["star", 0.225, 0.11, 0.14],
    ["gift", 0.94, 0.1, 0.13],
    ["heart", 0.36, 0.1, 0.11],
    ["bell", 0.67, 0.12, 0.13],
    ["tree", 0.035, 0.2, 0.15],
    ["cane", 0.95, 0.46, 0.16],
    ["flake", 0.5, 0.08, 0.1],
    ["star", 0.79, 0.24, 0.1],
    ["heart", 0.965, 0.92, 0.1],
    ["gift", 0.37, 0.9, 0.14],
    ["star", 0.5, 0.92, 0.12],
    ["tree", 0.64, 0.89, 0.16],
    ["flake", 0.25, 0.92, 0.09],
  ].map(([name, x, y, s], i) => ({
    p: doodle(name, s * H, k, colOf(i)),
    x: x * W,
    y: y * H,
    at: 90 + i * 85,
    a: rnd(-0.16, 0.16),
    ph: i * 1.7,
  }));
  // Curls of crayon thrown from the card.
  const curls = Array.from({ length: 60 }, (_, i) => {
    const c = pick(cards),
      a = rnd(0, TAU),
      v = H * rnd(0.5, 1.5);
    return {
      x: c.x + Math.cos(a) * c.w * 0.42,
      y: c.y + Math.sin(a) * c.h * 0.42,
      vx: Math.cos(a) * v * 1.2,
      vy: Math.sin(a) * v - H * 0.55,
      a: rnd(0, TAU),
      va: rnd(-7, 7),
      s: rnd(0.012, 0.026) * H,
      col: i % 4 ? colOf(i) : PAPER,
    };
  });
  const HOP = 430,
    TURN = 130,
    IN = 600, // walking in
    WAY = X + tall * 0.45;
  party(o, (t, dt, sec, out) => {
    const away = easeInOut(1 - out) * H * 0.9;
    g.save();
    behindCards(g, W, H, cards);
    for (const s of spots) {
      const q = easeBack(span(t, s.at, s.at + 260));
      if (q <= 0) continue;
      const beat = Math.floor(t / 125);
      drawSticker(g, s.p, s.x, s.y + Math.sin(t / 380 + s.ph) * H * 0.008, {
        a: s.a + Math.sin(beat * 2.4 + s.ph) * 0.035 + (1 - q) * 0.8,
        sx: q,
        o: out,
      });
    }
    g.lineCap = "round";
    for (const b of curls) {
      b.vy += H * 1.9 * sec;
      b.vx *= 1 - 0.7 * sec;
      b.x += b.vx * sec;
      b.y += b.vy * sec;
      b.a += b.va * sec;
      if (b.y > H * 1.05) continue;
      g.save();
      g.globalAlpha = out;
      g.translate(b.x, b.y);
      g.rotate(b.a);
      g.strokeStyle = b.col;
      g.lineWidth = b.s * 0.42;
      g.beginPath();
      g.moveTo(-b.s, 0);
      g.quadraticCurveTo(-b.s * 0.5, -b.s, 0, 0);
      g.quadraticCurveTo(b.s * 0.5, b.s, b.s, 0);
      g.stroke();
      g.restore();
    }
    g.restore();

    // The snowman he drew, swaying on the other side.
    const pq = easeBack(span(t, 180, 560));
    if (pq > 0) {
      const b = Math.sin((t / HOP) * Math.PI),
        s = Math.abs(b);
      drawSticker(
        g,
        pal,
        W - X,
        GROUND - tall * 0.35 - s * H * 0.03 + (1 - pq) * H * 0.6 + away,
        { a: b * 0.09, sx: 1 + (0.5 - s) * 0.05, sy: 1 - (0.5 - s) * 0.07 },
      );
    }

    // In from the side, round to us, and he dances.
    if (t < IN) {
      const gone =
        WAY *
        Math.sin(((t / IN) * Math.PI) / 2.6) *
        (1 / Math.sin(Math.PI / 2.6));
      walk.draw(g, X - WAY + gone, GROUND + away, { gone });
      return;
    }
    if (t < IN + TURN)
      round.draw(g, X, GROUND + away, 0.25 - 0.25 * span(t, IN, IN + TURN));
    else dance.draw(g, X, GROUND + away, (t - IN - TURN) / 520);
  });
}
export const reveal = { carry, exit, color, cheer, gap: 200 };
