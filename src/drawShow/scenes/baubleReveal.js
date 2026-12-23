// After the glass bauble: its splinters hang in the air, then stream after the number and
// melt together behind it into a drop of green glass, while the gold cap goes up on its cord.
// For the colour that drop is taken up on a glassblower's pipe, turns the band colour and is
// blown, breath by breath, into a new bauble with its own cap, which sets into the card. The
// celebration is glass blown like soap bubbles: they rise all over the stage, each takes on
// its pattern and has its cap popped on, and they clink against each other.
import { paintBall, paintCap } from "../baubleBurst.js";
import {
  clamp,
  easeOut,
  flying,
  paintGlow,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import { easeBack, lerp, lin, pic, putAt, rad, smooth, span } from "./kit.js";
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

const DROP = 0.5; // the drop of molten glass, its radius in em

/** Molten glass in a colour of its own, 1 px in radius times R: dark rim, light inside. */
const paintDrop = (R, k, [lite, body, deep]) =>
  pic(R * 2, R * 2, R, R, k, (g) => {
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.clip();
    g.fillStyle = rad(g, -0.1 * R, 0.25 * R, 0, 0, 0, R, [
      [0, lite],
      [0.5, body],
      [0.9, deep],
      [1, lite],
    ]);
    g.fillRect(-R, -R, R * 2, R * 2);
    // Streaks still turning in it.
    g.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const r = R * rnd(0.2, 0.85),
        a = rnd(0, TAU);
      g.strokeStyle = i % 3 ? "rgba(255,252,238,.16)" : "rgba(0,0,0,.12)";
      g.lineWidth = R * rnd(0.03, 0.1);
      g.beginPath();
      g.ellipse(0, 0, r, r * 0.8, 0.5, a, a + rnd(0.8, 2));
      g.stroke();
    }
    g.fillStyle = rad(
      g,
      -0.42 * R,
      -0.45 * R,
      0,
      -0.42 * R,
      -0.45 * R,
      0.36 * R,
      [
        [0, "rgba(255,255,255,.85)"],
        [0.35, "rgba(255,255,255,.35)"],
        [1, "rgba(255,255,255,0)"],
      ],
    );
    g.fillRect(-R, -R, R * 2, R * 2);
  });
const paintGreen = (em, k) =>
  paintDrop(em * DROP, k, ["#7fb397", "#2b6b51", "#0c3326"]);

/** The drop, never quite round. */
const drawDrop = (g, drop, size, t, o = 1) => {
  const w = Math.sin(t / 85) * 0.05;
  putAt(g, drop, 0, 0, { sx: size * (1 + w), sy: size * (1 - w), o });
};

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  travel(o, { peak: 1.12, up: 0.05 });
  if (rv) {
    // The glass is still in the air: the scene goes on until it is all here.
    rv.leave(ms * 0.84, rv.x - o.x, rv.y - o.y);
    frames(o.scene, ms, (t, dt) => rv.step(rv.D + t, dt));
  }
  const f = field(card, number, { pad: 1 }),
    air = flying(f.g, f.em * 4),
    drop = paintGreen(f.em, f.k),
    glow = paintGlow(f.em, "214,240,222", 0.5);
  f.cv.rig = { drop };
  let left = 0;
  frames(f.cv, ms + 900, (t, dt) => {
    f.wipe();
    // It grows by what melts into it.
    const q = smooth(span(t, ms * 0.36, ms * 0.84));
    if (q > 0) {
      putAt(f.g, glow, 0, 0, { sx: 1.5 * q, sy: 1.1 * q, o: 0.4 * q });
      drawDrop(f.g, drop, q, t);
    }
    for (left += dt; left > 0 && t > ms * 0.34 && t < ms * 0.8; left -= 26) {
      const a = rnd(0, TAU),
        r = f.em * DROP * rnd(0.6, 1.3);
      air.add({
        k: "glint",
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        vx: 0,
        vy: 0,
        fall: 0,
        a: rnd(-0.2, 0.2),
        s: f.em * rnd(0.05, 0.13),
        c: "#fffdf4",
        life: rnd(180, 380),
      });
    }
    air.step(dt);
  });
}
/** What is left in the scene goes by itself (baubleBurst.js); this only clears the last. */
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: ms * 0.16,
    delay: ms * 0.74,
    fill: "both",
  });

/** From the middle of the number to the nearer of the stage's top and foot. */
function roomRound(number) {
  const n = number.getBoundingClientRect(),
    y = n.top + n.height / 2;
  let e = number.parentElement;
  while (e && e.offsetHeight < n.height * 1.8) e = e.parentElement;
  if (!e) return n.height;
  const b = e.getBoundingClientRect();
  return Math.min(y - b.top, b.bottom - y);
}

const FULL = 560, // ms until the bauble is blown
  CAP = 600, // its cap is on
  SET = 740, // it starts to set
  DONE = 1010; // and is the card
async function color({ card, number, layer, band, cards }) {
  layer.style.opacity = 0;
  const many = cards.length > 1,
    old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig),
    f = field(card, number, {
      pad: many
        ? { l: 0.3, r: 0.3, t: 0.7, b: 0.3 }
        : { l: 1, r: 1, t: 1.6, b: 2 },
    }),
    { g, w, h, em, corner, k } = f,
    // On a low stage it stays small enough to leave its cap in the picture.
    R = Math.min(
      em * 1.12,
      many ? h / 2 + em * 0.12 : Math.max(em * 0.8, roomRound(number) * 0.86),
    ),
    green = old?.rig.drop ?? paintGreen(em, k),
    molten = paintDrop(em * DROP, k, [
      tone(band, 0.8),
      tone(band, 0.15),
      tone(band, -0.35),
    ]),
    glow = paintGlow(em * 1.7, tone(band, 0.3).slice(5, -3), 0.4),
    cap = paintCap(R, k),
    front = field(card, number, { pad: 0.1, front: true }),
    air = flying(g, em * 4);
  old?.remove();
  // The snowflakes on it, bent round the glass, and the light and shade that make it round.
  const print = pic(R * 2, R * 2, R, R, k, (p) => {
    p.strokeStyle = p.fillStyle = tone(band, 0.72, 0.5);
    p.lineCap = "round";
    for (let row = -2; row <= 2; row++)
      for (let c = -3; c <= 3; c++) {
        const lon = (c + (row & 1 ? 0.5 : 0)) * 0.5,
          lat = row * 0.46;
        if (Math.abs(lon) > 1.4) continue;
        p.save();
        p.translate(
          Math.sin(lon) * Math.cos(lat) * R * 0.98,
          Math.sin(lat) * R * 0.98,
        );
        p.scale(Math.cos(lon), Math.max(0.35, Math.cos(lat)));
        if ((row + c) & 1) {
          p.beginPath();
          p.arc(0, 0, R * 0.022, 0, TAU);
          p.fill();
        } else snowflake(p, 0, 0, R * 0.13);
        p.restore();
      }
  });
  const round = pic(R * 2, R * 2, R, R, k, (p) => {
    p.fillStyle = rad(p, -0.3 * R, -0.36 * R, R * 0.1, 0, 0, R * 1.42, [
      [0, tone(band, 0.55, 0.75)],
      [0.3, tone(band, 0.2, 0.12)],
      [0.5, tone(band, -0.4, 0.12)],
      [0.72, tone(band, -0.75, 0.68)],
      [1, tone(band, -0.95, 0.9)],
    ]);
    p.fillRect(-R, -R, R * 2, R * 2);
    // Light through the glass, low on the far side.
    p.fillStyle = rad(p, 0.34 * R, 0.62 * R, 0, 0.34 * R, 0.62 * R, R * 0.6, [
      [0, tone(band, 0.75, 0.5)],
      [1, tone(band, 0.75, 0)],
    ]);
    p.fillRect(-R, -R, R * 2, R * 2);
  });
  const gloss = pic(R * 2, R * 2, R, R, k, (p) => {
    const pane = (a0, a1, r0, r1, o) => {
      p.beginPath();
      p.arc(0, 0, r1 * R, a0, a1);
      p.arc(0, 0, r0 * R, a1, a0, true);
      p.closePath();
      p.fillStyle = lin(p, -0.8 * R, -0.8 * R, -0.1 * R, -0.1 * R, [
        [0, `rgba(255,255,255,${o})`],
        [1, `rgba(255,255,255,${o * 0.3})`],
      ]);
      p.fill();
    };
    p.filter = `blur(${R * 0.012 * k}px)`;
    pane(-2.66, -2.28, 0.72, 0.9, 0.85);
    pane(-2.2, -1.96, 0.73, 0.9, 0.7);
    p.filter = `blur(${R * 0.02 * k}px)`;
    pane(0.5, 1.1, 0.88, 0.93, 0.6);
  });
  // The pipe comes from below and holds the glass until the cap is on.
  const pw = em * 0.075,
    pipe = many
      ? null
      : pic(pw * 4, em * 3.4, pw * 2, 0, k, (p) => {
          const steel = (x) =>
            lin(p, -x, 0, x, 0, [
              [0, "#4d4128"],
              [0.3, "#f0e2ba"],
              [0.55, "#a58a54"],
              [1, "#42361f"],
            ]);
          p.fillStyle = steel(pw / 2);
          p.fillRect(-pw / 2, 0, pw, em * 3.4);
          // A collar, and the end still warm from the glass.
          p.fillStyle = steel(pw * 0.9);
          p.beginPath();
          p.roundRect(-pw * 0.9, em * 0.3, pw * 1.8, em * 0.09, pw * 0.3);
          p.fill();
          p.fillStyle = lin(p, 0, 0, 0, em * 0.28, [
            [0, tone(band, 0.4, 0.9)],
            [1, tone(band, 0.4, 0)],
          ]);
          p.fillRect(-pw / 2, 0, pw, em * 0.28);
        });

  let capped = false,
    settled = false;
  frames(f.cv, DONE + 520, (t, dt) => {
    f.wipe();
    // Two breaths, a rest between them, and a tremble after each.
    const r0 = em * DROP,
      one = easeOut(span(t, 70, 290)),
      two = easeOut(span(t, 330, FULL)),
      r =
        lerp(r0, lerp(r0, R, 0.4), one) +
        (R - r0) * 0.6 * two +
        Math.sin(t / 26) * em * 0.012 * (1 - span(t, FULL, SET)),
      // From a ball to the card, a little past it and back.
      p = easeBack(smooth(span(t, SET, DONE - 30))),
      flat = clamp(p, 0, 1),
      wob = Math.sin(t / 60) * 0.035 * (1 - flat) * (1 - 0.6 * two),
      a = Math.max(1, lerp(r * (1 + wob), w / 2, p)),
      b = Math.max(1, lerp(r * (1 - wob), h / 2, p)),
      c = Math.min(a, b, lerp(r, corner, smooth(flat))),
      hot = 1 - span(t, 200, FULL + 60),
      late = 1 - smooth(span(t, SET + 60, DONE));
    if (hot > 0) putAt(g, glow, 0, 0, { sx: a / em, sy: b / em, o: 0.7 * hot });
    if (!settled) {
      if (pipe) {
        const go = smooth(span(t, FULL - 30, FULL + 190)),
          come = 1 - easeOut(span(t, 0, 90));
        putAt(g, pipe, 0, b * 0.96 + (go + come) * em * 2.4, {
          a: Math.sin(t / 120) * 0.012,
        });
      }
      // The cap drops on, and hops off again when the glass goes flat.
      const on = span(t, CAP - 90, CAP),
        off = span(t, SET + 20, SET + 230),
        capAt = () =>
          putAt(g, cap, 0, R - b - (1 - on * on) * em * 0.35 - off * em * 0.5, {
            o: on * 3 * (1 - off),
            a: off * 0.5,
          });
      if (t > CAP - 90 && off < 1) capAt();
      g.save();
      cardPath(g, a * 2, b * 2, c);
      const taken = span(t, 20, 260);
      if (taken < 1) {
        // Green glass, turning the band colour from within.
        g.save();
        putAt(g, green, 0, 0, { sx: a / r0, sy: b / r0 });
        putAt(g, molten, 0, 0, { sx: a / r0, sy: b / r0, o: smooth(taken) });
        g.restore();
        cardPath(g, a * 2, b * 2, c);
      }
      const clear = smooth(span(t, 150, 420));
      g.globalAlpha = clear;
      g.fillStyle = band;
      g.fill();
      g.clip();
      g.globalAlpha = 1;
      const sx = a / R,
        sy = b / R;
      putAt(g, print, 0, 0, {
        sx,
        sy,
        a: 0,
        o: smooth(span(t, 330, FULL)) * late,
      });
      putAt(g, round, 0, 0, { sx, sy, o: clear * late });
      putAt(g, gloss, 0, 0, { sx, sy, o: clear * late });
      g.restore();
      if (t > CAP && !capped) {
        capped = true;
        for (let i = 0; i < 6; i++)
          air.add({
            k: "glint",
            x: rnd(-0.45, 0.45) * em,
            y: -R - rnd(-0.1, 0.25) * em,
            a: rnd(-0.2, 0.2),
            s: em * rnd(0.05, 0.12),
            c: "#fffdf4",
            life: rnd(220, 480),
          });
      }
    }
    air.step(dt);
    // As it sets, light runs over the wet glass.
    front.wipe();
    const m = lerp(-0.8, 0.85, smooth(span(t, SET + 40, DONE + 430))) * w,
      q = front.g;
    if (t > SET + 40) {
      cardPath(q, a * 2, b * 2, c);
      q.save();
      q.clip();
      q.transform(1, 0, -0.45, 1, 0, 0);
      q.fillStyle = lin(q, m - em * 0.5, 0, m + em * 0.5, 0, [
        [0, "rgba(255,255,255,0)"],
        [0.3, "rgba(255,255,255,.26)"],
        [0.46, "rgba(255,255,255,.06)"],
        [0.6, "rgba(255,255,255,.2)"],
        [1, "rgba(255,255,255,0)"],
      ]);
      q.fillRect(m - em * 0.5, -h, em, h * 2);
      q.restore();
    }
  }).then(() => {
    f.cv.remove();
    front.cv.remove();
  });
  // The number gives with every breath.
  const at = (ms) => ms / DONE;
  card.animate(
    [
      { transform: "scale(1)" },
      { offset: at(110), transform: "scale(.985)" },
      { offset: at(290), transform: "scale(1.02)" },
      { offset: at(350), transform: "scale(1)" },
      { offset: at(FULL), transform: "scale(1.045)" },
      { offset: at(CAP), transform: "translateY(.02em) scale(1.03)" },
      { offset: at(SET), transform: "scale(1.02)" },
      { offset: at(DONE - 110), transform: "scale(1.03, .98)" },
      { offset: 1, transform: "scale(1)" },
    ],
    { duration: DONE, easing: "ease-in-out" },
  );
  await settle(layer, 170, DONE - 20);
  settled = true;
  await new Promise((r) => setTimeout(r, 130));
}

// The glass of the celebration: the scene's own ivory, and muted colours that go with it.
const GLASS = [
  {
    g: ["#fffdf7", "#f0e9da", "#cdc2ab", "#877d68", "#3c3a30"],
    b: ["#0c3326", "#2b6b51", "#64a486"],
    ink: "#f7f0de",
  },
  {
    g: ["#e3edf2", "#9db6c4", "#64859a", "#36566b", "#142a38"],
    b: ["#a89a78", "#efe5cc", "#fffaf0"],
    ink: "#4d6f84",
  },
  {
    g: ["#efd6d0", "#b56e6a", "#863f42", "#54222a", "#260d12"],
    b: ["#a89a78", "#efe5cc", "#fffaf0"],
    ink: "#863f42",
  },
  {
    g: ["#dcefe2", "#6fa78b", "#357259", "#174633", "#082419"],
    b: ["#6d5426", "#b89a5c", "#efe0b6"],
    ink: "#174633",
  },
];

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 1.5),
    R = H * 0.085,
    air = flying(g, H);
  const looks = [
    ...GLASS,
    ...[...new Set(bands)].slice(0, 2).map((b) => ({
      g: [tone(b, 0.75), tone(b, 0.22), b, tone(b, -0.42), tone(b, -0.8)],
      b: ["#a89a78", "#efe5cc", "#fffaf0"],
      ink: tone(b, -0.25),
    })),
  ].map((q) => paintBall(R, k, q));
  const cap = paintCap(R, k);
  // Glass before it has a colour: a film with light along its edge.
  const film = pic(R * 2, R * 2, R, R, k, (p) => {
    p.beginPath();
    p.arc(0, 0, R * 0.99, 0, TAU);
    p.clip();
    p.fillStyle = rad(p, 0, 0, R * 0.4, 0, 0, R, [
      [0, "rgba(226,240,232,.06)"],
      [0.7, "rgba(214,234,226,.16)"],
      [0.93, "rgba(236,246,240,.5)"],
      [1, "rgba(255,255,255,.85)"],
    ]);
    p.fillRect(-R, -R, R * 2, R * 2);
    p.fillStyle = rad(p, 0.3 * R, 0.4 * R, 0, 0.3 * R, 0.4 * R, 0.7 * R, [
      [0, "rgba(222,190,186,.28)"],
      [0.5, "rgba(160,196,214,.18)"],
      [1, "rgba(160,196,214,0)"],
    ]);
    p.fillRect(-R, -R, R * 2, R * 2);
    p.lineCap = "round";
    p.strokeStyle = "rgba(255,255,255,.9)";
    p.lineWidth = R * 0.09;
    p.beginPath();
    p.arc(0, 0, R * 0.76, -2.6, -2.05);
    p.stroke();
    p.lineWidth = R * 0.05;
    p.beginPath();
    p.arc(0, 0, R * 0.8, 0.6, 0.95);
    p.stroke();
  });
  const n = 30,
    balls = Array.from({ length: n }, (_, i) => {
      const x = (((i * 0.618) % 1) * 0.98 + 0.01 + rnd(-0.015, 0.015)) * W;
      return {
        x,
        y: H * 1.1,
        dx: 0,
        vx: 0,
        t0: (i / n) * 900 - 120 + rnd(-40, 40),
        r: R * rnd(0.5, 1.2),
        top: rnd(0.02, 0.86) * H,
        look: looks[i % looks.length],
        ph: rnd(0, TAU),
        rung: -1e9,
        capped: false,
      };
    }).sort((a, b) => a.r - b.r);
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    g.globalAlpha = out;
    for (const b of balls) {
      b.age = t - b.t0;
      if (b.age < 0) continue;
      // Up fast on the breath that made it, then it floats, and leaves at the end.
      b.y =
        lerp(b.top, H + b.r * 1.3, Math.exp(-b.age / 330)) -
        b.age * H * 0.00004 -
        (1 - out) ** 2 * H * 0.12;
      b.vx += (-b.dx * 9 - b.vx * 3) * sec;
      b.dx += b.vx * sec;
      b.px = b.x + b.dx + Math.sin(t / 420 + b.ph) * b.r * 0.16;
    }
    // Two that touch ring, and swing apart.
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const a = balls[i],
          b = balls[j];
        if (a.age < 380 || b.age < 380 || out < 1) continue;
        const dx = b.px - a.px,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy) || 1,
          over = a.r + b.r - d;
        if (over <= 0) continue;
        const s = Math.sign(dx || 1) * (over * 26 + H * 0.02) * sec * 6;
        a.vx -= s;
        b.vx += s;
        if (t < Math.max(a.rung, b.rung) + 420) continue;
        a.rung = b.rung = t;
        const x = a.px + (dx / d) * a.r,
          y = a.y + (dy / d) * a.r;
        air.add({ k: "ring", x, y, r: R * 0.3, life: 300, c: "#fff6dd" });
        air.add({
          k: "glint",
          x,
          y,
          a: rnd(-0.3, 0.3),
          s: R * rnd(0.3, 0.55),
          c: "#fffdf4",
          life: 340,
        });
      }
    for (const b of balls) {
      if (b.age < 0) continue;
      const z = (b.r / R) * easeOut(span(b.age, 0, 300)),
        // Soft while it is hot: it wobbles like a bubble.
        w = Math.sin(b.age / 48 + b.ph) * 0.13 * Math.exp(-b.age / 260),
        set = smooth(span(b.age, 260, 560)),
        lean = Math.sin(t / 420 + b.ph + 0.6) * 0.14 + b.vx / H,
        on = span(b.age, 600, 690);
      const at = { a: lean, sx: z * (1 + w), sy: z * (1 - w) };
      if (set < 1) putAt(g, film, b.px, b.y, { ...at, o: 1 - set * set });
      if (set > 0) putAt(g, b.look, b.px, b.y, { ...at, o: set });
      if (on > 0) {
        if (!b.capped) {
          b.capped = true;
          air.add({
            k: "glint",
            x: b.px,
            y: b.y - b.r * 1.15,
            a: 0,
            s: b.r * 0.42,
            c: "#fffdf4",
            life: 300,
          });
        }
        const lift = (1 - on * on) * b.r * 0.55;
        putAt(g, cap, b.px + Math.sin(lean) * lift, b.y - lift, {
          a: lean,
          sx: z,
          o: Math.min(1, on * 3),
        });
      }
    }
    g.globalAlpha = 1;
    air.step(dt);
  });
}

export const reveal = { carry, exit, color, cheer };
