// After the course of blocks: the platforms drop away one by one and the number hops to the
// centre. For the colour studded bricks in the band colour rain down behind it and stack up,
// course by course, until they are the card. In the celebration the figure's friends jump
// up on both sides and dance while blocks fly about.
import { easeOut, paintGlow, pick, rnd, TAU } from "../paintKit.js";
import { buddy, LOOKS, paintCube, paintPlate, PLASTIC } from "./blocks.js";
import {
  bounce,
  disc,
  easeBack,
  lerp,
  lin,
  pic,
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
} from "./revealKit.js";

function carry(o) {
  const { card, finals, x, y, kx, ky, ms, delay = 0 } = o,
    rv = finals[0]?.rv,
    h = card.offsetHeight;
  if (rv) rv.go = true;
  // Two hops, landing with a squash like everything else in the scene.
  const at = (q, lift, sx, sy) =>
    `translate(${x * (1 - q)}px, ${y * (1 - q) - lift * h}px) scale(${lerp(kx, 1, q) * sx}, ${lerp(ky, 1, q) * sy})`;
  const up = "cubic-bezier(.2,.6,.4,1)",
    down = "cubic-bezier(.6,0,.8,.4)";
  card.animate(
    [
      { transform: at(0, 0, 1, 1), easing: "ease-in-out" },
      { transform: at(0.04, -0.03, 1.07, 0.88), offset: 0.14, easing: up },
      { transform: at(0.6, 0.2, 1, 1.06), offset: 0.38, easing: down },
      { transform: at(1, 0, 1.02, 1), offset: 0.6, easing: "ease-out" },
      { transform: at(1, -0.03, 1.08, 0.9), offset: 0.67, easing: up },
      { transform: at(1, 0.07, 0.99, 1.03), offset: 0.82, easing: down },
      { transform: at(1, 0, 1, 1) },
    ],
    { duration: ms, delay, fill: "backwards" },
  );
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
    duration: ms,
    fill: "forwards",
  });

/** A brick w x h with n studs on top; its origin is the middle of its front. */
const paintBrick = (w, h, n, k, band, q) =>
  pic(w + 2, h * 1.5, w / 2 + 1, h * 0.9, k, (g) => {
    const hi = tone(band, 0.34 + q),
      mid = tone(band, q),
      low = tone(band, -0.34 + q);
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + ((i + 0.5) * w) / n,
        r = (w / n) * 0.28;
      g.fillStyle = lin(g, cx - r, 0, cx + r, 0, [
        [0, hi],
        [0.4, mid],
        [1, low],
      ]);
      g.beginPath();
      g.roundRect(cx - r, -h * 0.72, r * 2, h * 0.3, h * 0.05);
      g.fill();
    }
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, h * 0.06);
    g.fillStyle = lin(g, 0, -h / 2, 0, h / 2, [
      [0, tone(band, 0.1 + q)],
      [1, tone(band, -0.08 + q)],
    ]);
    g.fill();
    g.fillStyle = hi;
    g.fillRect(-w / 2 + h * 0.04, -h / 2, w - h * 0.08, h * 0.07);
    g.fillStyle = low;
    g.fillRect(-w / 2 + h * 0.04, h / 2 - h * 0.07, w - h * 0.08, h * 0.07);
    g.fillRect(w / 2 - h * 0.05, -h / 2 + h * 0.04, h * 0.05, h * 0.92);
  });

const DROP = 300,
  STACK = 860, // the last brick is down
  END = 1160;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const f = field(card, number, { pad: { l: 0.4, r: 0.4, t: 1.7, b: 0.5 } }),
    { g, w, h, em, corner, k } = f,
    ROWS = 5,
    bh = h / ROWS,
    // Bricks four and two studs long, the joints of one course never over the last one's.
    unit = w / Math.round(w / (bh * 0.62)),
    n = Math.round(w / unit),
    kinds = {},
    brick = (len, q) =>
      (kinds[`${len}:${q}`] ??= paintBrick(len * unit, bh, len, k, band, q)),
    bricks = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    let x = 0;
    while (x < n) {
      let len = x === 0 && r % 2 ? 2 : 4;
      if (n - x < len) len = n - x;
      row.push({ x: (x + len / 2) * unit - w / 2, len });
      x += len;
    }
    // Every other course is laid from the right.
    if (r % 2) row.reverse();
    row.forEach((b, i) =>
      bricks.push({
        ...b,
        y: h / 2 - (r + 0.5) * bh,
        r,
        p: brick(b.len, pick([-0.07, 0, 0.07])),
        at: ((r + i / row.length) / ROWS) * (STACK - DROP) + rnd(0, 26),
        a: rnd(-0.5, 0.5),
      }),
    );
  }
  let shown,
    knocked = -1;
  await frames(f.cv, END, (t) => {
    f.wipe();
    const flat = smooth(span(t, STACK, END - 90)),
      solid = smooth(span(t, STACK - 40, STACK + 90));
    g.save();
    if (solid > 0) {
      g.globalAlpha = solid;
      cardPath(g, w, h, corner);
      g.shadowColor = "rgba(6,31,26,.42)";
      g.shadowBlur = em * 0.16 * k;
      g.shadowOffsetY = em * 0.06 * k;
      g.fillStyle = band;
      g.fill();
      g.shadowColor = "transparent";
      g.globalAlpha = 1;
    }
    if (t > STACK) {
      // The studs on top sink in and the corners round off.
      g.beginPath();
      g.roundRect(
        -w / 2,
        -h / 2 - bh * 0.3 * (1 - flat),
        w,
        h + bh * 0.3 * (1 - flat),
        corner * flat,
      );
      g.clip();
    }
    // From the top course down, so that studs go into the brick above them.
    for (let r = 0; r < ROWS; r++)
      for (const b of bricks) {
        if (b.r !== r) continue;
        const q = span(t, b.at, b.at + DROP);
        if (q <= 0) continue;
        const e = bounce(q);
        putAt(g, b.p, b.x, lerp(b.y - h * 1.15 - em * 0.5, b.y, e), {
          a: b.a * (1 - Math.min(1, q / 0.5)),
          o: Math.min(1, q * 6) * (1 - flat * 0.9),
        });
      }
    const shine = span(t, STACK - 20, STACK + 220);
    if (shine > 0 && shine < 1) {
      const x = lerp(-w * 0.8, w * 0.8, shine);
      g.fillStyle = lin(g, x - em * 0.5, -h / 2, x + em * 0.5, h / 2, [
        [0, "rgba(255,252,236,0)"],
        [0.5, "rgba(255,252,236,.4)"],
        [1, "rgba(255,252,236,0)"],
      ]);
      g.fillRect(-w / 2, -h / 2, w, h);
    }
    g.restore();
    // The number is knocked a little by every course that lands.
    const course = Math.floor(((t - DROP * 0.55) / (STACK - DROP)) * ROWS);
    if (course > knocked && course < ROWS) {
      knocked = course;
      card.animate(
        [
          { transform: "translateY(0)" },
          { transform: `translateY(${em * 0.022}px)`, offset: 0.35 },
          { transform: "translateY(0)" },
        ],
        { duration: 100 },
      );
    }
    if (!shown && t > STACK + 60) shown = settle(layer, 220);
  });
  f.cv.remove();
  await shown;
}

/* ---------- the celebration ---------- */

// The dances: what the limbs do at a beat b (one jump a beat), and how high it hops.
const DANCES = [
  // Both arms up, jumping.
  (b) => {
    const s = Math.abs(Math.sin(b * Math.PI));
    return {
      hop: s,
      arms: [2.6 + s * 0.4, -2.6 - s * 0.4],
      legs: [s * 0.4, -s * 0.4],
      face: "happy",
    };
  },
  // Arms swinging across to one side and the other.
  (b) => {
    const s = Math.sin(b * Math.PI);
    return {
      hop: 0.25 * Math.abs(s),
      arms: [s * 1.5, s * 1.5],
      legs: [-s * 0.35, -s * 0.35],
      lean: s * 0.1,
      face: "happy",
    };
  },
  // One arm up, then the other, kicking.
  (b) => {
    const s = Math.sin(b * Math.PI);
    return {
      hop: 0.4 * Math.abs(s),
      arms: [s > 0 ? 2.8 * s : 0.3, s < 0 ? 2.8 * s : -0.3],
      legs: [Math.max(0, -s) * 0.9, -Math.max(0, s) * 0.9],
      face: "happy",
    };
  },
  // Waving to everyone, swaying.
  (b) => {
    const s = Math.sin(b * Math.PI);
    return {
      hop: 0.6 * Math.abs(s),
      arms: [0.9, -2.6 + Math.sin(b * TAU) * 0.35],
      legs: [0.18, -0.18],
      lean: s * 0.12,
      face: "happy",
    };
  },
];
function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    left = Math.min(...cards.map((c) => c.x - c.w / 2)),
    right = Math.max(...cards.map((c) => c.x + c.w / 2)),
    room = Math.max(H * 0.3, Math.min(left, W - right)),
    ramp = (b) => [tone(b, 0.4), b, tone(b, -0.38)],
    // Two on each side of the cards, on platforms of their own.
    u = Math.min(H * 0.052, room * 0.088),
    plates = [
      PLASTIC.green,
      ...bands.map(ramp),
      PLASTIC.blue,
      PLASTIC.plum,
    ].map((c) => paintPlate(u * 4.6, u * 1.1, u * 0.9, 4, k, c)),
    crew = [
      [room * 0.72, H * 0.93, 0],
      [room * 0.36, H * 0.7, 1],
      [W - room * 0.72, H * 0.93, 2],
      [W - room * 0.36, H * 0.7, 3],
    ].map(([x, y, i]) => ({
      x,
      y,
      look: LOOKS[i],
      dance: DANCES[i],
      p: plates[i % plates.length],
      at: 40 + [0, 150, 70, 220][i],
    })),
    cubes = [
      ...bands.map(ramp),
      ...bands.map(ramp),
      PLASTIC.green,
      PLASTIC.cream,
      PLASTIC.blue,
      PLASTIC.wine,
      PLASTIC.plum,
    ].map((c) => paintCube(H * 0.028, k, c)),
    glow = paintGlow(100, "255,246,220", 1);
  let bits = [],
    more = 0,
    burst = false;
  const toss = (x, y, vx, vy) =>
    bits.push({
      p: pick(cubes),
      x,
      y,
      vx,
      vy,
      a: rnd(0, TAU),
      va: rnd(-9, 9),
      s: rnd(0.5, 1.25),
    });
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    if (!burst) {
      burst = true;
      for (const c of cards)
        for (let i = 0; i < 90 / cards.length; i++) {
          const a = rnd(0, TAU),
            v = H * rnd(0.5, 1.7);
          toss(
            c.x + Math.cos(a) * c.w * 0.4,
            c.y + Math.sin(a) * c.h * 0.4,
            Math.cos(a) * v,
            Math.sin(a) * v - H * 0.5,
          );
        }
    }
    const wave = span(t, 0, 520);
    g.globalCompositeOperation = "lighter";
    for (const c of cards)
      putAt(g, glow, c.x, c.y, {
        sx: (c.w * (0.7 + wave)) / 100,
        sy: (c.h * (0.9 + wave)) / 100,
        o: 0.5 * (1 - wave),
      });
    g.globalCompositeOperation = "source-over";
    // Fountains of blocks from both lower corners.
    for (more += t < 1450 ? dt : 0; more > 34; more -= 34) {
      const m = Math.random() < 0.5 ? 0 : 1;
      toss(
        m ? W * 1.01 : -W * 0.01,
        H * 0.9,
        (m ? -1 : 1) * rnd(0.3, 1.1) * H,
        -rnd(1.1, 1.9) * H,
      );
    }
    bits = bits.filter((b) => b.y < H * 1.1);
    for (const b of bits) {
      b.vy += H * 2.3 * sec;
      b.x += b.vx * sec;
      b.y += b.vy * sec;
      b.a += b.va * sec;
      putAt(g, b.p, b.x, b.y, { a: b.a, sx: b.s, o: out });
    }
    const beat = t / 230;
    for (const m of crew) {
      const q = easeBack(span(t, m.at, m.at + 330));
      if (q <= 0) continue;
      const base = m.y + (1 - q) * H * 0.7 + easeOut(1 - out) * H * 0.7,
        { hop, ...pose } = m.dance(beat);
      putAt(g, m.p, m.x, base);
      g.fillStyle = "rgba(3,18,14,.28)";
      disc(g, m.x, base - u * 0.05, u * 1.5 * (1 - hop * 0.25), u * 0.3);
      g.fill();
      g.save();
      g.translate(m.x, base - hop * u * 1.5 - u * 0.05);
      buddy(g, 0, 0, u, m.look, {
        ...pose,
        squash: Math.max(0, 0.35 - hop) * 0.6,
      });
      g.restore();
    }
  });
}
export const reveal = { carry, exit, color, cheer, gap: 170 };
