// After the elves' workshop: the figures hop off the toys, and the belt takes the toys away
// (toyGroup.js). For its colour a card is put together from building blocks in the band
// colour, one under each figure, and a mallet knocks them into one. The celebration has the
// elves jumping along the foot of the stage and throwing their toys in the air.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  pick,
  rnd,
  TAU,
} from "../paintKit.js";
import { easeBack, lerp, lin, pic, putAt, smooth, span } from "./kit.js";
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
import {
  drawArm,
  drawElf,
  ELVES,
  MALLET,
  paintMallet,
  PAINTS,
  paintToy,
  TOY_KINDS,
} from "./toyArt.js";

const CHIPS = ["#ecd6ae", "#cfae7d", "#fff6dd"];

function carry(o) {
  const rv = o.finals[0]?.rv;
  if (rv) rv.left = performance.now();
  travel(o, { peak: 1.13, up: 0.2, turn: (o.i ?? 0) % 2 ? 2.5 : -2.5 });
  const f = field(o.card, o.number, { pad: 1, k: 1 }),
    air = flying(f.g, f.em * 5),
    { w, h, em } = f;
  for (let i = 0; i < 16; i++)
    air.add({
      k: i % 4 ? "paper" : "glint",
      x: rnd(-0.5, 0.5) * w,
      y: rnd(0, 0.45) * h,
      vx: rnd(-2, 2) * em,
      vy: rnd(-2.4, 0.4) * em,
      fall: em * 6,
      a: rnd(0, TAU),
      va: rnd(-7, 7),
      sp: rnd(3, 8),
      s: em * (i % 4 ? rnd(0.02, 0.045) : rnd(0.08, 0.16)),
      c: pick(CHIPS),
      life: rnd(380, 760),
    });
  frames(f.cv, o.ms, (t, dt) => {
    f.wipe();
    air.step(dt);
  }).then(() => f.cv.remove());
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], {
    duration: ms * 0.95,
    fill: "forwards",
  });

const LAND = 250, // the first block is down
  NEXT = 105,
  BLOW = 690,
  END = 1000;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 0.9, r: 1.3, t: 1.3, b: 0.7 } }),
    { g, w, h, em, corner, k } = f,
    count = Math.max(1, number.textContent.trim().length),
    air = flying(g, em * 5),
    bw = w / count,
    mallet = paintMallet(em * 0.95, k);
  /** Block i of the row: a bevelled piece of the card. */
  const block = (i) =>
    pic(bw + 2, h + 2, bw / 2 + 1, h / 2 + 1, k, (q) => {
      const a = i ? em * 0.05 : corner,
        b = i < count - 1 ? em * 0.05 : corner;
      const shape = (d) => {
        q.beginPath();
        q.roundRect(-bw / 2 + d, -h / 2 + d, bw - d * 2, h - d * 2, [
          Math.max(0, a - d),
          Math.max(0, b - d),
          Math.max(0, b - d),
          Math.max(0, a - d),
        ]);
      };
      shape(0);
      q.fillStyle = tone(band, -0.32);
      q.fill();
      q.save();
      q.clip();
      q.fillStyle = tone(band, 0.42);
      q.fillRect(-bw, -h / 2, bw * 2, em * 0.06);
      q.fillRect(-bw / 2, -h, em * 0.045, h * 2);
      q.restore();
      shape(em * 0.055);
      q.fillStyle = lin(q, -bw / 2, -h / 2, bw / 2, h / 2, [
        [0, tone(band, 0.16)],
        [0.5, band],
        [1, tone(band, -0.12)],
      ]);
      q.fill();
      // The grain of the wood under the paint.
      q.clip();
      q.lineWidth = em * 0.008;
      for (let j = 0; j < 7; j++) {
        const y = rnd(-0.5, 0.5) * h;
        q.strokeStyle = tone(band, j % 2 ? 0.4 : -0.35, 0.25);
        q.beginPath();
        q.moveTo(-bw / 2, y);
        q.quadraticCurveTo(0, y + rnd(-0.07, 0.07) * em, bw / 2, y);
        q.stroke();
      }
    });
  const blocks = mixUp(Array.from({ length: count }, (_, i) => i)).map(
      (i, turn) => ({
        i,
        art: block(i),
        at: LAND + turn * NEXT,
        x: (i - (count - 1) / 2) * bw,
        a: rnd(0.5, 1.1) * (i < count / 2 ? -1 : 1),
        hit: false,
      }),
    ),
    whole = pic(w, h, w / 2, h / 2, k, (q) => {
      cardPath(q, w, h, corner);
      q.fillStyle = band;
      q.fill();
    });
  const dust = (x, y, m) =>
    air.add({
      k: "puff",
      x,
      y,
      vx: rnd(-1.4, 1.4) * em,
      vy: m * rnd(0.1, 0.8) * em,
      fall: 0,
      s: em * rnd(0.08, 0.2),
      life: rnd(260, 460),
    });
  let blown = false;
  const run = frames(f.cv, END + 260, (t, dt) => {
    f.wipe();
    const shut = smooth(span(t, BLOW, BLOW + 70)),
      fade = 1 - span(t, END, END + 90);
    g.save();
    g.shadowColor = "rgba(6,31,26,.45)";
    g.shadowBlur = 0.16 * em * k;
    g.shadowOffsetY = 0.07 * em * k;
    for (const b of blocks) {
      const q = span(t, b.at - LAND, b.at);
      if (!q) continue;
      const v = q * q,
        since = t - b.at,
        // Loosely set down, with gaps between them, until the mallet comes.
        gap = (1 - shut) * 0.055 * em * (b.i - (count - 1) / 2),
        jar = since > 0 ? Math.exp(-since / 70) * Math.sin(since / 22) : 0;
      putAt(g, b.art, b.x + gap, -(1 - v) * em * 0.95 + jar * em * 0.03, {
        a: b.a * (1 - v) + jar * 0.03,
        sx: lerp(0.8, 1, v),
        o: Math.min(1, q * 4) * fade,
      });
      if (since > 0 && !b.hit) {
        b.hit = true;
        for (let i = 0; i < 6; i++) dust(b.x + rnd(-0.5, 0.5) * bw, h / 2, 0.4);
      }
    }
    g.restore();
    // The seams close.
    putAt(g, whole, 0, 0, { o: span(t, BLOW + 70, BLOW + 190) * fade });
    // The mallet comes down on the row.
    const come = easeOut(span(t, BLOW - 260, BLOW - 90)),
      fall = span(t, BLOW - 90, BLOW) ** 2,
      go = easeInOut(span(t, BLOW + 50, BLOW + 240));
    if (come && go < 1) {
      const z = em * 0.95,
        lift = (1 - fall) * 0.3 + go * 0.6;
      putAt(g, mallet, w * 0.16 + z * MALLET, -h / 2 - z * (0.29 + lift), {
        a: lerp(-1.5, -Math.PI, fall) + go * 0.9,
        o: Math.min(come * 2, (1 - go) * 2, 1),
      });
    }
    if (!blown && t >= BLOW) {
      blown = true;
      for (let i = 0; i < 26; i++) {
        const y = rnd(-0.5, 0.5) * h,
          side = i % 3 === 0; // off the end of the row
        air.add({
          k: i % 4 ? "paper" : "glint",
          x: side ? w / 2 : rnd(-0.5, 0.5) * w,
          y: side ? y : (i % 2 ? 0.5 : -0.5) * h,
          vx: (side ? rnd(0.6, 3) : rnd(-1.6, 1.6)) * em,
          vy: rnd(-2.6, 0.8) * em,
          fall: em * 5,
          a: rnd(0, TAU),
          va: rnd(-7, 7),
          sp: rnd(3, 8),
          s: em * (i % 4 ? rnd(0.02, 0.045) : rnd(0.09, 0.18)),
          c: pick([...CHIPS, tone(band, 0.35)]),
          life: rnd(320, 640),
        });
      }
    }
    air.step(dt);
  });
  card.animate(
    [
      { transform: "none" },
      { transform: "none", offset: BLOW / END, easing: "ease-out" },
      {
        transform: "translateY(.05em) scale(1.03,.94)",
        offset: (BLOW + 45) / END,
      },
      { transform: "scale(.99,1.03)", offset: (BLOW + 150) / END },
      { transform: "none" },
    ],
    { duration: END },
  );
  await settle(layer, 170, BLOW + 130);
  run.then(() => f.cv.remove());
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    s = H * 0.135, // u of the elves
    N = 6,
    elves = [...mixUp([...ELVES]), ...ELVES].slice(0, N).map((look, i) => ({
      look,
      x: W * (0.07 + (0.86 * i) / (N - 1)) + rnd(-0.01, 0.01) * W,
      t0: i * 45 + rnd(0, 70),
      ph: rnd(0, 2),
      z: rnd(0.92, 1.08),
    })),
    r = H * 0.05,
    toys = TOY_KINDS.map((kind, i) =>
      paintToy(
        r,
        2,
        kind,
        PAINTS[i % PAINTS.length],
        PAINTS[(i + 2) % PAINTS.length],
      ),
    ),
    // Building blocks in the colours of the cards.
    cubes = [...new Set(bands), "#2f6e53", "#efe0b8"].map((c) =>
      pic(r * 1.5, r * 1.5, r * 0.75, r * 0.75, 2, (q) => {
        q.beginPath();
        q.roundRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4, r * 0.16);
        q.fillStyle = tone(c, -0.3);
        q.fill();
        q.beginPath();
        q.roundRect(-r * 0.58, -r * 0.62, r * 1.2, r * 1.2, r * 0.1);
        q.fillStyle = lin(q, -r, -r, r, r, [
          [0, tone(c, 0.35)],
          [1, c],
        ]);
        q.fill();
        q.fillStyle = tone(c, c === "#efe0b8" ? -0.55 : 0.8);
        q.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU - TAU / 4,
            d = r * (i % 2 ? 0.17 : 0.4);
          q.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        }
        q.fill();
      }),
    ),
    thrown = Array.from({ length: 30 }, (_, i) => {
      const e = elves[i % N];
      return {
        art: i % 2 ? pick(cubes) : toys[(i / 2) % toys.length],
        x: e.x,
        y: H * 0.86,
        vx: rnd(-0.32, 0.32) * H,
        vy: -rnd(1.15, 1.95) * H,
        a: rnd(-0.4, 0.4),
        va: rnd(-5, 5),
        z: rnd(0.8, 1.25),
        t0: 130 + Math.floor(i / N) * 230 + rnd(0, 150),
      };
    }),
    tints = [
      ...bands,
      ...bands.map((b) => tone(b, 0.5)),
      "#fff6dd",
      "#c9ab6b",
      "#5d9c7c",
    ],
    paper = Array.from({ length: 120 }, () => ({
      x: rnd(0, W),
      y: rnd(-0.9, -0.02) * H,
      v: rnd(0.35, 0.7) * H,
      ph: rnd(0, TAU),
      s: H * rnd(0.007, 0.014),
      c: pick(tints),
    }));
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const p of paper) {
      p.y += p.v * sec;
      if (p.y < -9 || p.y > H + 9) continue;
      const a = t / 160 + p.ph;
      g.save();
      g.globalAlpha = out;
      g.translate(p.x + Math.sin(a * 0.6) * H * 0.02, p.y);
      g.rotate(a * 0.5);
      g.scale(1, Math.cos(a));
      g.fillStyle = p.c;
      g.fillRect(-p.s, -p.s * 0.6, p.s * 2, p.s * 1.2);
      g.restore();
    }
    for (const p of thrown) {
      if (t < p.t0) continue;
      p.vy += H * 2.5 * sec;
      p.x += p.vx * sec;
      p.y += p.vy * sec;
      p.a += p.va * sec;
      if (p.y > H * 1.15) continue;
      const z = p.z * easeBack(span(t, p.t0, p.t0 + 160));
      putAt(g, p.art, p.x, p.y, { a: p.a, sx: Math.max(0, z), o: out });
    }
    for (const e of elves) {
      const up = easeBack(span(t, e.t0, e.t0 + 300)),
        down = 1 - smooth(clamp(out, 0, 1)),
        beat = (t - e.t0) / 150 + e.ph,
        hop = Math.abs(Math.sin(beat)) * 0.3,
        wave = Math.sin(beat * 2);
      if (!up) continue;
      g.save();
      g.translate(e.x, H + (1.35 + (1 - up) * 3 + down * 3 - hop) * s * e.z);
      g.scale(s * e.z, s * e.z);
      g.rotate(0.05 * Math.sin(beat));
      drawElf(g, e.look, {
        joy: 1,
        tilt: 0.09 * Math.sin(beat),
        swing: clamp(-Math.cos(beat) * 0.6, -0.8, 0.6),
      });
      drawArm(g, e.look, -1, -0.82 - 0.08 * wave, -2.55 - 0.1 * wave);
      drawArm(g, e.look, 1, 0.82 + 0.08 * wave, -2.55 + 0.1 * wave);
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 130 };
