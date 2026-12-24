// After the card stunt: the numbers leave their boards, the boards go down and the whole stand
// cheers. For the colour each number gets a small team of its own: heads come up behind the
// card, their boards rise with the backs out and turn over to the band colour in a wave, and
// close up into the card. In the celebration they march in from both sides and a stadium wave
// runs along the foot of the stage.
import { easeInOut, easeOut, mixUp, pick, rnd, TAU } from "../paintKit.js";
import { easeBack, pic, smooth, span } from "./kit.js";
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
import { doodle, drawSticker, LINE, PAPER, tonkla } from "./tonklaPuppet.js";
import { walker } from "./tonklaWalk.js";

function carry(o) {
  const rv = o.finals[0]?.rv;
  if (rv) rv.go = true;
  travel(o, { peak: 1.13, up: 0.09, turn: o.i % 2 ? 2 : -2 });
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], {
    duration: ms,
    fill: "forwards",
  });

const RISE = 170,
  TURN = 210,
  SWEEP = 430, // from the first board to the last
  SHUT = 860, // all of them are round
  END = 1180;
async function color({ card, number, layer, band, i }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 0.3, r: 0.3, t: 1, b: 0.3 } }),
    { g, w, h, em, corner, k } = f,
    ny = 3,
    nx = Math.max(4, Math.round(w / (h / ny))),
    cw = w / nx,
    ch = h / ny,
    from = i % 2 ? 1 : 0;
  const boards = Array.from({ length: nx * ny }, (_, j) => {
    const x = j % nx,
      y = Math.floor(j / nx),
      u = from ? 1 - x / (nx - 1) : x / (nx - 1);
    return {
      x: -w / 2 + (x + 0.5) * cw,
      y: -h / 2 + (y + 0.5) * ch,
      at: 60 + ((u * 3 + (ny - 1 - y) / ny) / 4) * SWEEP + rnd(0, 25),
      shade: rnd(-0.09, 0.05),
    };
  });
  // Three of them look over the top edge.
  const boy = tonkla(em * 1.42, k, ["front"]),
    team = [-0.31, 0, 0.31].map((x, j) => ({
      x: x * w,
      // As soon as the boards below them are up.
      at:
        60 + (((from ? 0.5 - x : 0.5 + x) * 3 + 0.67) / 4) * SWEEP + RISE * 0.7,
      ph: j * 1.3,
    }));
  let shown;
  await frames(f.cv, END, (t) => {
    f.wipe();
    const shut = smooth(span(t, SHUT, SHUT + 150));
    for (const b of team) {
      const q =
          easeBack(span(t, b.at, b.at + 240)) *
          (1 - easeInOut(span(t, END - 230, END - 30))),
        glad = t > SHUT - 60;
      if (q <= 0.02) continue;
      g.save();
      g.beginPath();
      g.rect(-w, -h / 2 - em * 2, w * 2, em * 2 + em * 0.05);
      g.clip();
      boy.draw(
        g,
        b.x,
        -h / 2 +
          em * (1.42 - 0.56 * q) -
          (glad ? Math.abs(Math.sin(t / 80 + b.ph)) * em * 0.07 : 0),
        {
          face: glad ? "laugh" : "happy",
          nod: Math.sin(t / 110 + b.ph) * 0.06,
        },
      );
      g.restore();
    }
    g.save();
    cardPath(g, w, h, corner);
    g.clip();
    const gap = em * 0.035 * (1 - shut);
    for (const b of boards) {
      const up = easeOut(span(t, b.at, b.at + RISE)),
        q = span(t, b.at + RISE + 40, b.at + RISE + 40 + TURN);
      if (!up) continue;
      const sy = Math.abs(Math.cos(Math.PI * q)),
        bw = cw - gap,
        bh = (ch - gap) * sy * up;
      g.fillStyle = q < 0.5 ? "#2f6b55" : tone(band, b.shade * (1 - shut));
      g.fillRect(
        b.x - bw / 2,
        b.y + (ch - gap) / 2 - ((ch - gap) * (up * (1 + sy))) / 2,
        bw,
        bh,
      );
      if (q > 0 && q < 1) {
        g.fillStyle = `rgba(4,20,15,${(1 - sy) * 0.35})`;
        g.fillRect(
          b.x - bw / 2,
          b.y + (ch - gap) / 2 - ((ch - gap) * (up * (1 + sy))) / 2,
          bw,
          bh,
        );
      }
    }
    g.restore();
    if (shut > 0) {
      g.save();
      g.globalAlpha = shut;
      g.shadowColor = "rgba(6,31,26,.42)";
      g.shadowBlur = em * 0.16 * k;
      g.shadowOffsetY = em * 0.06 * k;
      cardPath(g, w, h, corner);
      g.fillStyle = band;
      g.fill();
      g.restore();
    }
    if (!shown && t > SHUT + 120) shown = settle(layer, 160);
  });
  f.cv.remove();
  await shown;
}

/* ---------- the celebration ---------- */

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    tall = H * 0.4,
    boy = tonkla(tall, k, ["front"]),
    walk = walker(tall, k),
    N = Math.max(5, Math.round(W / (tall * 0.52))),
    cols = [...new Set(bands), "#5f9278", "#a04a50", "#7f9fb0"],
    names = mixUp(["heart", "star", "tree", "gift", "bell", "flake", "cane"]);
  // Each stands as low as it takes to be seen under the card above, those with a board lower.
  const footAt = (x, more) =>
    Math.min(
      H * 1.42,
      Math.max(
        H * 1.1,
        ...cards
          .filter((c) => Math.abs(c.x - x) < c.w / 2 + tall * 0.22)
          .map((c) => c.y + c.h / 2 + tall * more + H * 0.03),
      ),
    );
  const row = Array.from({ length: N }, (_, i) => ({
    x: ((i + 0.5) / N) * W,
    // Every second one holds up a drawing on a board.
    board:
      i % 2
        ? board(
            names[(i >> 1) % names.length],
            tall * 0.4,
            k,
            cols[(i >> 1) % cols.length],
          )
        : null,
    y: footAt(((i + 0.5) / N) * W, i % 2 ? 1.42 : 1.06),
    ph: rnd(0, 6),
  }));
  // Little boards thrown in the air.
  const bits = Array.from({ length: 70 }, (_, i) => {
    const c = pick(cards),
      a = rnd(0, TAU);
    return {
      x: c.x + Math.cos(a) * c.w * 0.45,
      y: c.y + Math.sin(a) * c.h * 0.45,
      vx: Math.cos(a) * H * rnd(0.3, 1.2),
      vy: -H * rnd(0.35, 1.15),
      a: rnd(0, TAU),
      va: rnd(-4, 4),
      f: rnd(0, TAU),
      vf: rnd(6, 15),
      s: rnd(0.012, 0.024) * H,
      col: i % 4 ? cols[i % cols.length] : PAPER,
    };
  });
  const LAP = 820,
    IN = 640; // marching in
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const b of bits) {
      b.vy += H * 1.5 * sec;
      b.vx *= 1 - 0.8 * sec;
      if (b.vy > H * 0.42) b.vy = H * 0.42;
      b.x += b.vx * sec;
      b.y += b.vy * sec;
      b.a += b.va * sec;
      b.f += b.vf * sec;
      g.save();
      g.globalAlpha = out;
      g.translate(b.x, b.y);
      g.rotate(b.a);
      g.scale(1, Math.cos(b.f));
      g.fillStyle = b.col;
      g.fillRect(-b.s / 2, -b.s / 2, b.s, b.s);
      g.restore();
    }
    // The wave: each jumps as it comes by, arms up, and sits back down.
    for (const front of [false, true])
      for (const b of row) {
        if (!!b.board === front) continue;
        const come = easeBack(span(t, (b.x / W) * 220, (b.x / W) * 220 + 300)),
          p = (((t - IN - (b.x / W) * LAP * 0.8) % LAP) + LAP) % LAP,
          q =
            t > IN + (b.x / W) * LAP * 0.8
              ? Math.sin(Math.PI * span(p, 0, LAP * 0.62))
              : 0,
          y =
            b.y +
            (1 - come) * tall -
            q * H * 0.07 +
            easeInOut(1 - out) * tall * 1.2,
          sway = Math.sin(t / 130 + b.ph);
        if (!b.board && t < IN) {
          const right = b.x > W / 2,
            gone = walk.step * 2.6 * (t / IN);
          walk.draw(
            g,
            b.x + (right ? 1 : -1) * (walk.step * 2.6 - gone),
            b.y + (1 - easeOut(span(t, 0, 260))) * tall,
            { gone, flip: right },
          );
          continue;
        }
        const up = b.board ? 1 : 0.18 + 0.82 * q;
        boy.draw(g, b.x, y, {
          face: q > 0.25 ? "laugh" : "happy",
          armL: 2.62 * up + sway * 0.05,
          armR: -2.62 * up + sway * 0.05,
          legL: q * 0.25,
          legR: -q * 0.25,
          nod: sway * 0.05,
          sy: 1 + q * 0.03,
        });
        if (b.board)
          drawSticker(g, b.board, b.x, y - tall * (0.99 + q * 0.03), {
            a: sway * 0.04,
          });
      }
  });
}
/** A board with a doodle on it, held by its lower edge. */
function board(name, s, k, col) {
  const d = doodle(name, s * 0.74, k, col),
    m = s * 0.06,
    art = pic(s + m * 2, s + m * 2, s / 2 + m, s + m, k, (g) => {
      g.beginPath();
      g.roundRect(-s / 2, -s, s, s, s * 0.08);
      g.fillStyle = PAPER;
      g.fill();
      g.lineWidth = s * 0.032;
      g.strokeStyle = LINE;
      g.stroke();
      drawSticker(g, d, 0, -s / 2);
    });
  return { art, halo: pic(1, 1, 0, 0, 1, () => {}) };
}
export const reveal = { carry, exit, color, cheer, gap: 130 };
