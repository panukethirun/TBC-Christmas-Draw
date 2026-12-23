// After the cuckoo clocks: the bird takes the number off its sign and flies it to its place,
// while the signs are rolled up and the clocks are drawn away. For the colour two painted
// shutters in the band colour swing shut behind the number and make the card, and the bird
// looks out over them. The celebration sends the birds out from behind the cards.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  pick,
  rnd,
  TAU,
} from "../paintKit.js";
import { drawBird } from "./cuckooArt.js";
import { easeBack, lerp, lin, pic, putAt, span } from "./kit.js";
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

const FEATHERS = ["#7fa3ab", "#f3e9d2", "#a8586a", "#d6e4e6"];
/** A feather s long about 0, 0. */
const feather = (g, s, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-s * 0.5, 0);
  g.quadraticCurveTo(0, -s * 0.24, s * 0.5, 0);
  g.quadraticCurveTo(0, s * 0.2, -s * 0.5, 0);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.6)";
  g.lineWidth = s * 0.035;
  g.beginPath();
  g.moveTo(-s * 0.68, 0);
  g.lineTo(s * 0.42, 0);
  g.stroke();
};

function carry(o) {
  const { card, number, ms, delay = 0 } = o,
    rv = o.finals[0]?.rv;
  if (rv) rv.left = performance.now() + delay;
  travel(o, { peak: 1.1, up: 0.26, turn: o.x > 0 ? 3 : -3, at: 0.6 });
  const f = field(card, number, { pad: { l: 1.4, r: 1.4, t: 1.5, b: 0.4 } }),
    { g, w, h, em } = f,
    face = (o.i ?? 0) % 2 ? -1 : 1,
    drift = Array.from({ length: 5 }, () => ({
      x: rnd(-0.4, 0.4) * w,
      y: -h * 0.5,
      a: rnd(0, TAU),
      ph: rnd(0, TAU),
      s: em * rnd(0.16, 0.26),
      c: pick(FEATHERS),
      t0: rnd(0.1, 0.6) * ms,
    }));
  // It holds the number in its claws, lets go of it over its place and is off.
  frames(f.cv, ms + delay + 330, (now, dt, sec) => {
    f.wipe();
    const t = now - delay,
      go = span(t, ms * 0.72, ms + 330);
    for (const b of drift) {
      const u = t - b.t0;
      if (u < 0) continue;
      b.y += em * 0.9 * sec;
      g.save();
      g.globalAlpha = 1 - span(u, 260, 560);
      g.translate(b.x + Math.sin(u / 110 + b.ph) * em * 0.16, b.y);
      g.rotate(b.a + Math.sin(u / 110 + b.ph) * 0.5);
      feather(g, b.s, b.c);
      g.restore();
    }
    const s = em * 1.05,
      x = face * go * go * em * 1.5,
      y = -h * 0.36 - easeOut(span(t, 0, 120)) * em * 0.06 - go * go * em * 1.3;
    g.save();
    g.globalAlpha = span(t, 0, 60) * (1 - span(go, 0.6, 1));
    g.translate(x, y + Math.sin(t / 42) * em * 0.03);
    g.scale(face * s, s);
    g.rotate(-0.1 - go * 0.35);
    drawBird(
      g,
      Math.sin(t / 42),
      go > 0 ? 0.6 : 0,
      rv ? (o.i ?? 0) % 2 === 1 : false,
    );
    g.restore();
  }).then(() => f.cv.remove());
}
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1 },
      {
        transform: "translateY(1.5%)",
        opacity: 1,
        offset: 0.42,
        easing: "cubic-bezier(.5,0,.8,.5)",
      },
      { transform: "translateY(-105%)", opacity: 1 },
    ],
    { duration: ms, fill: "forwards" },
  );

const SHUT = 430,
  PEEP = 520,
  SET = 830,
  END = 1010;
async function color({ card, number, layer, band, i, cards }) {
  layer.style.opacity = 0;
  const low = card.offsetTop > cards[0].offsetTop + 8, // under another line of cards
    f = field(card, number, { pad: { l: 0.8, r: 0.8, t: 1.1, b: 0.5 } }),
    { g, w, h, em, corner, k } = f,
    air = flying(g, em * 5),
    face = i % 2 ? -1 : 1;
  /** A shutter: painted boards in the band colour, framed; m: which side it hangs on. */
  const leaf = (m) =>
    pic(w / 2 + 2, h + 2, m < 0 ? 1 : w / 2 + 1, h / 2 + 1, k, (q) => {
      // Origin on its hinge; the picture reaches from there to the middle of the card.
      q.save();
      q.translate((-m * w) / 2, 0);
      cardPath(q, w, h, corner);
      q.clip();
      q.fillStyle = band;
      q.fillRect(-w, -h, w * 2, h * 2);
      const N = 5,
        bw = w / 2 / N;
      for (let j = 0; j < N; j++) {
        const x = m < 0 ? -w / 2 + j * bw : j * bw;
        q.fillStyle = lin(q, x, 0, x + bw, 0, [
          [0, tone(band, 0.5, 0.55)],
          [0.14, tone(band, 0.2, 0.1)],
          [0.8, tone(band, -0.3, 0.06)],
          [1, tone(band, -0.5, 0.6)],
        ]);
        q.fillRect(x, -h / 2, bw, h);
        for (let n = 0; n < 5; n++) {
          q.strokeStyle = tone(band, n % 2 ? 0.4 : -0.35, 0.22);
          q.lineWidth = em * 0.008;
          const y0 = rnd(0, bw);
          q.beginPath();
          q.moveTo(x + y0, -h / 2);
          q.quadraticCurveTo(x + y0 + rnd(-0.04, 0.04) * em, 0, x + y0, h / 2);
          q.stroke();
        }
      }
      q.strokeStyle = tone(band, -0.3, 0.75);
      q.lineWidth = em * 0.03;
      const a = m < 0 ? -w / 2 : 0;
      q.beginPath();
      q.roundRect(
        a + em * 0.05,
        -h / 2 + em * 0.05,
        w / 2 - em * 0.1,
        h - em * 0.1,
        em * 0.07,
      );
      q.stroke();
      q.restore();
    });
  const leaves = [
    [-1, leaf(-1)],
    [1, leaf(1)],
  ];
  let hit = false;
  const run = frames(f.cv, END + 420, (t, dt) => {
    f.wipe();
    // The bird, behind the card's upper edge.
    if (!low) {
      const up =
        easeBack(span(t, PEEP - 60, PEEP + 130)) *
        (1 - easeInOut(span(t, END + 60, END + 260)));
      if (up > 0) {
        const call = Math.max(
          0,
          Math.sin(span(t, PEEP + 130, PEEP + 340) * Math.PI),
        );
        g.save();
        g.beginPath();
        g.rect(-w, -h * 2, w * 2, h * 1.5);
        g.clip();
        g.translate(0, -h / 2 + (1 - up) * em * 0.72 + em * 0.06);
        g.scale(face * em * 1.15, em * 1.15);
        g.rotate(call * 0.2);
        drawBird(g, -0.1 + call, call, i % 2 === 1);
        g.restore();
      }
    }
    if (t < END + 170)
      for (const [m, art] of leaves) {
        const q = span(t, m > 0 ? 45 : 0, SHUT + (m > 0 ? 45 : 0)),
          since = t - SHUT - (m > 0 ? 45 : 0),
          // Swinging to, and rebounding a little.
          open =
            since < 0
              ? 1 - q * q
              : 0.1 * Math.exp(-since / 60) * Math.abs(Math.sin(since / 38)),
          a = open * 1.72;
        g.save();
        g.translate((m * w) / 2, 0);
        // The free edge comes towards us: it is taller the further it stands open.
        const c = Math.cos(a),
          near = 1 + 0.16 * Math.sin(a);
        g.transform(c, 0, 0, near, 0, 0);
        g.shadowColor = "rgba(6,31,26,.45)";
        g.shadowBlur = 0.16 * em * k;
        g.shadowOffsetY = 0.07 * em * k;
        putAt(g, art, 0, 0, { o: span(t, 0, 60) });
        g.shadowColor = "transparent";
        if (a > 0.02) {
          g.globalCompositeOperation = "source-atop";
          g.fillStyle = `rgba(30,12,0,${0.42 * Math.sin(Math.min(a, TAU / 4))})`;
          g.fillRect(m < 0 ? 0 : -w / 2, -h / 2, w / 2, h);
        }
        g.restore();
      }
    if (!hit && t > SHUT + 45) {
      hit = true;
      for (let j = 0; j < 18; j++) {
        const m = j % 2 ? 1 : -1;
        air.add({
          k: j % 3 ? "puff" : "flake",
          x: rnd(-0.5, 0.5) * w,
          y: (m * h) / 2,
          vx: rnd(-1.4, 1.4) * em,
          vy: m * rnd(0.3, 1.6) * em,
          va: rnd(-3, 3),
          s: em * (j % 3 ? rnd(0.08, 0.2) : rnd(0.02, 0.04)),
          fall: em,
          life: rnd(300, 620),
        });
      }
    }
    air.step(dt);
  });
  card.animate(
    [
      { transform: "none" },
      {
        transform: "scale(.985)",
        offset: (SHUT - 60) / END,
        easing: "ease-in",
      },
      {
        transform: "scale(1.045,1.03)",
        offset: (SHUT + 60) / END,
        easing: "ease-out",
      },
      { transform: "scale(.992)", offset: (SHUT + 190) / END },
      { transform: "none", offset: (SHUT + 300) / END },
      { transform: "none" },
    ],
    { duration: END },
  );
  await settle(layer, END - SET, SET);
  run.then(() => f.cv.remove());
  await new Promise((q) => setTimeout(q, 60));
}

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    N = Math.max(10, cards.length * 3),
    s = H * 0.3,
    birds = Array.from({ length: N }, (_, i) => {
      const from = cards[i % cards.length],
        side = i % 2 ? 1 : -1,
        x0 = from.x + side * from.w * rnd(0.1, 0.35),
        up = i % 3 !== 0;
      return {
        x0,
        y0: from.y,
        // Out over the edge of the stage, in a bow.
        x1: x0 + side * W * rnd(0.25, 0.6),
        y1: up ? -H * rnd(0.2, 0.35) : H * rnd(-0.1, 0.25),
        cx: x0 + side * W * rnd(0.05, 0.2),
        cy: up ? H * rnd(0.02, 0.3) : H * rnd(0.95, 1.15),
        side,
        t0: i * 55 + rnd(0, 60),
        ms: rnd(1050, 1450),
        z: rnd(0.62, 1),
        ph: rnd(0, TAU),
        wine: i % 2 === 1,
      };
    }),
    tints = [...FEATHERS, ...bands, ...bands.map((b) => tone(b, 0.5))],
    drift = Array.from({ length: 80 }, () => {
      const c = pick(cards),
        a = rnd(0, TAU),
        v = rnd(0.5, 1.7) * H;
      return {
        x: c.x + Math.cos(a) * c.w * 0.4,
        y: c.y + Math.sin(a) * c.h * 0.3,
        vx: Math.cos(a) * v * 1.3,
        vy: Math.sin(a) * v - H * 0.45,
        s: H * rnd(0.035, 0.075),
        c: pick(tints),
        a: rnd(0, TAU),
        ph: rnd(0, TAU),
        t0: rnd(0, 420),
      };
    });
  const at = (b, q) => {
    const p = 1 - q;
    return [
      p * p * b.x0 + 2 * p * q * b.cx + q * q * b.x1,
      p * p * b.y0 + 2 * p * q * b.cy + q * q * b.y1,
    ];
  };
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const p of drift) {
      if (t < p.t0) continue;
      const e = Math.exp(-3 * sec);
      p.vx *= e;
      p.vy = p.vy * e + H * 0.62 * sec;
      const u = (t - p.t0) / 170 + p.ph;
      p.x += (p.vx + Math.sin(u) * H * 0.16) * sec;
      p.y += p.vy * sec;
      g.save();
      g.globalAlpha = out * span(t - p.t0, 0, 90);
      g.translate(p.x, p.y);
      g.rotate(p.a + Math.sin(u) * 0.7);
      g.scale(1, 0.55 + 0.45 * Math.cos(u * 0.8));
      feather(g, p.s, p.c);
      g.restore();
    }
    for (const b of birds) {
      const q = span(t, b.t0, b.t0 + b.ms);
      if (!q || q === 1) continue;
      const v = lerp(q, q * q, 0.45),
        [x, y] = at(b, v),
        [x2, y2] = at(b, Math.min(1, v + 0.02)),
        tilt = clamp(Math.atan2(y2 - y, Math.abs(x2 - x) + 1e-3), -1, 0.8);
      g.save();
      g.globalAlpha = out;
      g.translate(x, y);
      const z = s * b.z * lerp(0.5, 1, easeOut(span(q, 0, 0.3)));
      g.scale(b.side * z, z);
      g.rotate(tilt * 0.8);
      g.translate(0, 0.25);
      const flap = Math.sin(t / 48 + b.ph);
      drawBird(g, flap, flap > 0.5 ? 0.5 : 0, b.wine);
      g.restore();
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 130 };
