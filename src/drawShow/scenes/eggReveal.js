// After the boiled egg: the number leaves the broken shell with crumbs of it still falling.
// For the colour two halves of a shell close behind it; the egg is dipped in dye of the band
// colour, which wax patterns and the number keep off, then it cracks and what was in it is
// the card. In the celebration painted eggs drop into the straw, and chicks in Christmas hats
// hatch out of them and hop about.
import {
  clamp,
  easeOut,
  paintGlow,
  pick,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import { eggHalf, trace } from "./egg.js";
import {
  disc,
  easeBack,
  groundShadow,
  lerp,
  lin,
  pic,
  poly,
  putAt,
  rad,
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

/* ---------- pieces of shell ---------- */

/** Small broken pieces, about 2r across: the outside of the shell and its inside. */
const paintBits = (r, colors, k) =>
  colors.map((c, n) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * TAU + rnd(-0.3, 0.3),
        q = r * rnd(0.6, 1);
      return [Math.cos(a) * q, Math.sin(a) * q * 0.8];
    });
    return pic(r * 2.4, r * 2.4, r * 1.2, r * 1.2, k, (g) => {
      g.save();
      g.translate(r * 0.05, r * 0.12);
      poly(g, pts);
      g.fillStyle = "#a98f6b";
      g.fill();
      g.restore();
      poly(g, pts);
      g.save();
      g.clip();
      g.fillStyle = rad(g, -r * 0.3, -r * 0.4, 0, 0, 0, r * 1.1, [
        [0, tone(c, 0.7)],
        [0.5, c],
        [1, tone(c, -0.28)],
      ]);
      g.fillRect(-r, -r, r * 2, r * 2);
      for (let i = 0; i < 9; i++) {
        g.fillStyle = n % 2 ? "rgba(255,250,236,.6)" : "rgba(110,78,52,.5)";
        disc(g, rnd(-r, r), rnd(-r, r), r * rnd(0.03, 0.09));
        g.fill();
      }
      g.restore();
    });
  });
/** Things that are thrown and tumble: add({ p, x, y, vx, vy, z, life }) and step(). */
function tumbling(g, unit) {
  let all = [];
  return {
    add: (q) =>
      all.push({
        a: rnd(0, TAU),
        va: rnd(-6, 6),
        f: rnd(0, TAU),
        vf: rnd(5, 11),
        age: 0,
        ...q,
      }),
    step(sec, fall = 2.6, o = 1) {
      all = all.filter((q) => (q.age += sec) < q.life);
      for (const q of all) {
        q.vy += unit * fall * sec;
        q.x += q.vx * sec;
        q.y += q.vy * sec;
        q.a += q.va * sec;
        q.f += q.vf * sec;
        g.save();
        g.translate(q.x, q.y);
        g.rotate(q.a);
        const turn = Math.cos(q.f);
        putAt(g, q.p, 0, 0, {
          sx: q.z,
          sy: q.z * (Math.abs(turn) < 0.12 ? 0.12 : turn),
          o: Math.min(1, (1 - q.age / q.life) * 4) * o,
        });
        g.restore();
      }
    },
  };
}
const SHELL = ["#f3e6cc", "#eadbbd", "#f8eedb", "#dcc7a2"];

/* ---------- out of the shell ---------- */

function carry(o) {
  travel(o, { peak: 1.17, up: 0.13, turn: 1.5, at: 0.6 });
  const { card, number, ms } = o,
    f = field(card, number, { pad: { l: 0.9, r: 0.9, t: 0.7, b: 2 } }),
    { g, em, w, h } = f,
    glow = paintGlow(em * 1.7, "255,226,164", 0.5),
    bits = paintBits(em * 0.075, SHELL, f.k),
    down = tumbling(g, em * 3.4);
  let due = 0;
  frames(f.cv, ms + 450, (t, dt, sec) => {
    f.wipe();
    // The light it stood in fades as it gets away from the shell.
    putAt(g, glow, 0, em * 0.1, {
      sx: 1.15,
      sy: 0.8,
      o: 0.34 * smooth(span(t, 0, 200)) * (1 - smooth(span(t, 380, ms))),
    });
    // Crumbs of shell come up with it and drop off again.
    const rate = t < 40 || t > 640 ? 0 : t < 220 ? 0.13 : 0.035;
    for (due += dt * rate; due > 1; due--) {
      const x = rnd(-0.42, 0.42) * w;
      down.add({
        p: pick(bits),
        x,
        y: h * rnd(0.28, 0.4),
        vx: x * rnd(0.4, 1.6),
        vy: -em * rnd(0.6, 2.2),
        z: rnd(0.35, 1.25),
        life: rnd(0.6, 0.9),
      });
    }
    down.step(sec);
  }).then(() => f.cv.remove());
}
// The cup gives a nod as the number lets go, then sinks with what is left of the shell.
const exit = (scene, ms) =>
  scene.animate(
    [
      { transform: "none", opacity: 1, easing: "ease-out" },
      {
        transform: "translateY(3.5%) scale(1.012,.985)",
        opacity: 1,
        offset: 0.16,
        easing: "ease-in-out",
      },
      {
        transform: "translateY(-1%)",
        opacity: 1,
        offset: 0.34,
        easing: "cubic-bezier(.5,0,.8,.5)",
      },
      { transform: "translateY(70%)", opacity: 0.8, offset: 0.9 },
      { transform: "translateY(86%)", opacity: 0 },
    ],
    { duration: ms * 0.88, fill: "forwards" },
  );

/* ---------- the egg is dyed ---------- */

// The egg lies on its side: its outline, over the top from left to right, then back below.
const outline = (A, B, from, to, n = 30) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = lerp(from, to, i / n),
      x = -Math.cos(a);
    return [x * A, -Math.sign(Math.sin(a) || 1) * eggHalf(x) * B];
  });
const eggPath = (g, A, B) => poly(g, outline(A, B, 0.001, TAU - 0.001, 120));

/** The light and shade of a big smooth egg, over whatever colour it has. */
function eggLight(g, A, B, light, dark) {
  g.fillStyle = rad(g, -A * 0.3, -B * 0.45, B * 0.1, 0, 0, A * 1.12, [
    [0, light],
    [0.4, light.replace(/[\d.]+\)$/, "0)")],
    [0.62, dark.replace(/[\d.]+\)$/, "0)")],
    [1, dark],
  ]);
  g.fillRect(-A * 1.1, -B * 1.1, A * 2.2, B * 2.2);
  g.fillStyle = lin(g, 0, B * 0.1, 0, B, [
    [0, dark.replace(/[\d.]+\)$/, "0)")],
    [1, dark],
  ]);
  g.fillRect(-A * 1.1, 0, A * 2.2, B * 1.1);
  g.save();
  g.translate(-A * 0.5, -B * 0.62);
  g.rotate(-0.42);
  g.scale(1, 0.3);
  g.fillStyle = rad(g, 0, 0, 0, 0, 0, A * 0.2, [
    [0, "rgba(255,255,255,.85)"],
    [0.5, "rgba(255,255,255,.4)"],
    [1, "rgba(255,255,255,0)"],
  ]);
  g.fillRect(-A, -A, A * 2, A * 2);
  g.restore();
}
const paintPlain = (A, B, k) =>
  pic(A * 2.2, B * 2.2, A * 1.1, B * 1.1, k, (g) => {
    eggPath(g, A, B);
    g.clip();
    g.fillStyle = "#ead9b9";
    g.fillRect(-A * 1.1, -B * 1.1, A * 2.2, B * 2.2);
    eggLight(g, A, B, "rgba(255,253,246,.9)", "rgba(112,84,54,.62)");
    for (let i = 0; i < 420; i++) {
      const a = rnd(0, TAU),
        q = Math.sqrt(Math.random()),
        s = B * (Math.random() < 0.12 ? rnd(0.008, 0.016) : rnd(0.002, 0.007));
      g.fillStyle = `rgba(${i % 3 ? "122,86,56" : "92,70,58"},${rnd(0.22, 0.6)})`;
      disc(g, Math.cos(a) * q * A, Math.sin(a) * q * B, s, s * 0.85);
      g.fill();
    }
  });
/** The same egg out of the dye: the wax drawn on it has kept its lines pale. */
const paintDyed = (A, B, band, k) =>
  pic(A * 2.2, B * 2.2, A * 1.1, B * 1.1, k, (g) => {
    eggPath(g, A, B);
    g.clip();
    g.fillStyle = band;
    g.fillRect(-A * 1.1, -B * 1.1, A * 2.2, B * 2.2);
    // Rows that follow the round of the shell, above and below the number.
    const at = (u, v) => {
      const x = Math.sin((u * Math.PI) / 2);
      return [x * A, v * eggHalf(x) * B];
    };
    const row = (v, fn, n) => {
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n) * 2 - 1;
        fn(...at(u, v), Math.cos((u * Math.PI) / 2) ** 0.7, i);
      }
    };
    const line = (v, wide, c, dash) => {
      g.beginPath();
      for (let i = 0; i <= 80; i++) {
        const [x, y] = at((i / 80) * 2 - 1, v + (dash && i % 2 ? dash : 0));
        g.lineTo(x, y);
      }
      g.strokeStyle = c;
      g.lineWidth = B * wide;
      g.stroke();
    };
    g.lineJoin = g.lineCap = "round";
    const wax = "#fff0cf",
      deep = tone(band, -0.3),
      pale = tone(band, 0.35);
    for (const m of [-1, 1]) {
      line(m * 0.615, 0.022, wax);
      line(m * 0.66, 0.012, pale);
      line(m * 0.975, 0.09, deep);
      line(m * 0.9, 0.016, wax);
      line(m * 0.86, 0.02, wax, m * -0.05);
      g.strokeStyle = g.fillStyle = wax;
      row(
        m * 0.75,
        (x, y, z, i) => {
          if (i % 2) {
            g.save();
            g.translate(x, y);
            g.scale(z, 1);
            snowflake(g, 0, 0, B * 0.062);
            g.restore();
          } else {
            disc(g, x, y, B * 0.017 * z, B * 0.017);
            g.fill();
          }
        },
        23,
      );
    }
    // Dots thinly over the ends.
    g.fillStyle = tone(band, 0.55, 0.8);
    for (const v of [-0.42, -0.14, 0.14, 0.42])
      row(
        v,
        (x, y, z) => {
          if (z > 0.62) return;
          disc(g, x, y, B * 0.02 * z, B * 0.022);
          g.fill();
        },
        19,
      );
    eggLight(g, A, B, "rgba(255,246,222,.5)", "rgba(44,18,4,.55)");
  });

const SHUT = 270, // the halves have met
  DYE = [300, 590], // it goes under and comes up
  BURST = 800;
async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  let dyed;
  const f = field(card, number, {
      pad: { l: 2, r: 2, t: 1.35, b: 1.35 },
    }),
    { g, w, h, em, corner } = f,
    A = w * 0.625,
    B = Math.max(h * 0.86, em * 1.08),
    plain = paintPlain(A, B, f.k),
    glow = paintGlow(A * 1.25, "255,232,184", 0.3),
    thick = em * 0.028,
    fly = tumbling(g, em * 3.4);
  // A pale number on a pale shell: it gets a dark edge, which does not show before that.
  number.style.setProperty(
    "--look-text-shadow",
    "0 0 .035em #6b4526, 0 0 .06em #6b4526cc, 0 .035em .1em #4a2c14d9",
  );
  // The seam between the halves, and five cracks up and five down from it, make ten pieces.
  const M = 5,
    seam = Array.from({ length: M * 4 + 1 }, (_, i) => {
      const x = Math.sin(((i / (M * 4)) * 2 - 1) * (Math.PI / 2));
      return [
        x * A,
        i % (M * 4)
          ? (i % 2 ? -1 : 1) * rnd(0.03, 0.075) * B + 0.04 * B * Math.sin(i)
          : 0,
      ];
    }),
    cuts = [1, -1].map((m) =>
      Array.from({ length: M + 1 }, (_, j) => {
        const a = (j / M) * Math.PI,
          x = -Math.cos(a),
          end = [x * A, -m * eggHalf(x) * B],
          [x0, y0] = seam[j * 4];
        if (j % M === 0) return { a, pts: [[x0, y0]] };
        return {
          a,
          pts: Array.from({ length: 7 }, (_, i) => {
            const z = i % 6 ? (i % 2 ? 1 : -1) * rnd(0.02, 0.055) * A : 0;
            return [lerp(x0, end[0], i / 6) + z, lerp(y0, end[1], i / 6)];
          }),
        };
      }),
    );
  const pieces = cuts.flatMap((side, s) =>
    Array.from({ length: M }, (_, j) => {
      const l = side[j],
        r = side[j + 1],
        arc = s
          ? outline(A, B, TAU - r.a, TAU - l.a, 12)
          : outline(A, B, r.a, l.a, 12),
        pts = [
          ...seam.slice(j * 4, j * 4 + 5),
          ...r.pts.slice(1),
          ...arc.slice(1, -1),
          ...[...l.pts].reverse().slice(0, -1),
        ],
        x = pts.reduce((q, p) => q + p[0], 0) / pts.length,
        y = pts.reduce((q, p) => q + p[1], 0) / pts.length,
        x0 = Math.min(...pts.map((p) => p[0])) - thick * 2,
        y0 = Math.min(...pts.map((p) => p[1])) - thick * 2,
        size = [
          Math.max(...pts.map((p) => p[0])) + thick * 2 - x0,
          Math.max(...pts.map((p) => p[1])) + thick * 2 - y0,
          x - x0,
          y - y0,
          f.k,
        ];
      const face = (inner) =>
        pic(...size, (q) => {
          q.translate(-x, -y);
          // The broken edge of the shell, white in its thickness, then its face.
          q.save();
          q.translate(thick * 0.4, thick);
          poly(q, pts);
          q.fillStyle = inner ? "#a98f6b" : "#fff6e2";
          q.fill();
          q.restore();
          poly(q, pts);
          q.save();
          q.clip();
          if (inner) {
            q.fillStyle = rad(q, x, y, 0, x, y, A * 0.5, [
              [0, "#fffdf5"],
              [0.6, "#efe2c9"],
              [1, "#c9b18a"],
            ]);
            q.fillRect(x - A, y - A, A * 2, A * 2);
          } else q.drawImage(dyed.cv, -dyed.ox, -dyed.oy, dyed.w, dyed.h);
          q.restore();
        });
      const out = Math.hypot(x / A, y / B) || 1;
      return {
        face,
        x,
        y,
        a: 0,
        f: 0,
        vx: (x / A / out) * em * rnd(5, 6.4),
        vy: (y / B / out) * em * rnd(3.6, 4.6) - em * 1.7,
        va: rnd(-3.4, 3.4),
        vf: rnd(4, 8) * (j % 2 ? 1 : -1),
      };
    }),
  );
  const lines = cuts.flatMap((side) => side.slice(1, -1).map((c) => c.pts)),
    mid = seam.length >> 1,
    seamR = seam.slice(mid),
    seamL = seam.slice(0, mid + 1).reverse(),
    crumbs = paintBits(
      em * 0.06,
      [band, "#f3e6cc", tone(band, 0.3), "#f8eedb"].map(hexOf),
      f.k,
    ),
    half = (m) => [
      ...seam,
      ...(m < 0
        ? outline(A, B, Math.PI, 0.001, 40)
        : outline(A, B, Math.PI, TAU - 0.001, 40)),
    ],
    halves = [half(-1), half(1)];
  const drops = [-0.52, -0.2, 0.14, 0.45].map((u, i) => ({
    x: u * A,
    y: eggHalf(u) * B,
    t0: DYE[1] - 90 + ((i * 2) % 4) * 45,
    r: em * rnd(0.032, 0.05),
  }));
  let open = false,
    splash = 0;
  // The dyed egg and the faces of its pieces are painted one a frame while the shell is
  // closing: all at once they would hold up the first frame.
  const toPaint = [
    () => (dyed = paintDyed(A, B, band, f.k)),
    ...pieces.flatMap((p) => [
      () => (p.out = p.face(false)),
      () => (p.inn = p.face(true)),
    ]),
  ];
  const step = (t, dt, sec) => {
    f.wipe();
    const a = t - BURST;
    for (const paint of toPaint.splice(0, a >= 0 ? Infinity : t ? 1 : 0))
      paint();
    if (a < 0) {
      const shut = span(t, 0, SHUT),
        // Together quickly, a clack, and a little give.
        apart =
          (1 - shut) ** 1.6 * em * 1.9 +
          Math.sin(Math.PI * span(t, SHUT, SHUT + 90)) * em * 0.02,
        dip =
          Math.sin(Math.PI * smooth(span(t, DYE[0] - 40, DYE[1] + 90))) *
          em *
          0.12,
        shiver = span(t, 640, BURST) ** 2 * Math.sin(t / 8.5) * 0.013;
      g.save();
      g.globalAlpha = Math.min(1, t / 110);
      g.translate(0, dip);
      g.rotate(shiver + 0.02 * Math.sin(Math.PI * span(t, SHUT, SHUT + 170)));
      const level = lerp(B * 1.12, -B * 1.15, smooth(span(t, ...DYE)));
      if (apart > 0.3)
        halves.forEach((pts, i) => {
          const m = i ? 1 : -1;
          g.save();
          g.translate(0, m * apart);
          g.rotate(m * (1 - shut) * 0.16);
          // The hollow of the shell shows behind its broken edge.
          disc(g, 0, 0, A * 0.965, B * 0.13);
          g.fillStyle = "#b99a6c";
          g.fill();
          poly(g, pts);
          g.save();
          g.clip();
          putAt(g, plain, 0, 0);
          g.restore();
          g.beginPath();
          for (const p of seam) g.lineTo(...p);
          g.lineJoin = "round";
          g.strokeStyle = "#8c7452";
          g.lineWidth = thick * 1.3;
          g.stroke();
          g.strokeStyle = "#fffaec";
          g.lineWidth = thick * 0.95;
          g.stroke();
          g.restore();
        });
      else {
        if (t < DYE[1]) putAt(g, plain, 0, 0);
        const wave = (x) =>
          level +
          Math.sin(x / (em * 0.24) + t / 48) * em * 0.022 +
          Math.sin(x / (em * 0.41) - t / 63) * em * 0.03;
        if (t > DYE[0] && dyed) {
          g.save();
          if (t < DYE[1]) {
            g.beginPath();
            g.moveTo(-A * 1.1, B * 1.3);
            for (let i = 0; i <= 40; i++) {
              const x = lerp(-A * 1.1, A * 1.1, i / 40);
              g.lineTo(x, wave(x));
            }
            g.lineTo(A * 1.1, B * 1.3);
            g.clip();
          }
          putAt(g, dyed, 0, 0);
          // Wet for a while.
          eggPath(g, A, B);
          g.clip();
          if (t < DYE[1]) {
            for (const [wide, c] of [
              [0.2, tone(band, -0.45, 0.3)],
              [0.09, tone(band, -0.45, 0.4)],
              [0.03, tone(band, 0.75, 0.95)],
            ]) {
              g.beginPath();
              for (let i = 0; i <= 40; i++) {
                const x = lerp(-A * 1.1, A * 1.1, i / 40);
                g.lineTo(x, wave(x));
              }
              g.strokeStyle = c;
              g.lineWidth = em * wide;
              g.stroke();
            }
          }
          g.restore();
          // Drops jump where the dye goes up its sides.
          if (t < DYE[1] - 40)
            for (splash += dt; splash > 13; splash -= 13) {
              const v = clamp(level / B, -0.95, 0.95),
                m = pick([-1, 1]);
              fly.add({
                p: pick(crumbs),
                x: m * Math.sqrt(1 - v * v) * A * 0.98,
                y: level + dip,
                vx: m * em * rnd(0.3, 1.6),
                vy: -em * rnd(0.8, 2.6),
                z: 0,
                r: em * rnd(0.014, 0.034),
                life: 0.4,
              });
            }
        }
      }
      // The cracks run out from the top of the seam, with light behind them.
      const run = easeOut(span(t, 620, 760));
      if (run > 0) {
        g.lineCap = g.lineJoin = "round";
        const all = (wide, c) => {
          g.lineWidth = em * wide;
          g.strokeStyle = c;
          trace(g, seamR, Math.min(1, run * 1.5));
          trace(g, seamL, Math.min(1, run * 1.5));
          for (const q of lines) trace(g, q, span(run, 0.3, 1));
        };
        all(0.026, tone(band, -0.7));
        const lit = span(t, 690, BURST);
        if (lit > 0) {
          g.globalCompositeOperation = "lighter";
          all(0.085, `rgba(255,196,104,${0.25 * lit})`);
          g.globalCompositeOperation = "source-over";
          all(0.02, `rgba(255,248,222,${lit})`);
        }
      }
      g.restore();
      for (const d of drops) {
        const v = t - d.t0;
        if (v < 0) continue;
        const hang = easeOut(span(v, 0, 90)),
          fall = Math.max(0, v - 90) / 1000,
          y = d.y + dip + d.r * 1.6 * hang + 8 * em * fall * fall;
        g.globalAlpha = 1 - span(v, 260, 340);
        g.fillStyle = band;
        g.beginPath();
        g.moveTo(d.x, y - d.r * 2.6 * hang);
        g.quadraticCurveTo(d.x + d.r, y - d.r * 0.8, d.x + d.r, y);
        g.arc(d.x, y, d.r, 0, Math.PI);
        g.quadraticCurveTo(d.x - d.r, y - d.r * 0.8, d.x, y - d.r * 2.6 * hang);
        g.fill();
        g.fillStyle = "rgba(255,246,226,.6)";
        disc(g, d.x - d.r * 0.35, y, d.r * 0.2, d.r * 0.36);
        g.fill();
        g.globalAlpha = 1;
      }
    } else {
      if (!open) {
        open = true;
        for (let i = 0; i < 46; i++) {
          const q = rnd(0, TAU),
            z = Math.sqrt(Math.random());
          fly.add({
            p: crumbs[i % 4],
            x: Math.cos(q) * A * z,
            y: Math.sin(q) * B * z,
            vx: Math.cos(q) * em * rnd(2, 6.5),
            vy: Math.sin(q) * em * rnd(1.5, 4) - em * 2,
            z: rnd(0.4, 1.3),
            life: rnd(0.4, 0.62),
          });
        }
      }
      // What was in it.
      const s = 0.93 + 0.07 * easeBack(span(a, 0, 200));
      putAt(g, glow, 0, 0, {
        sx: 0.8 + 0.4 * span(a, 0, 260),
        sy: 0.6 + 0.3 * span(a, 0, 260),
        o: 0.75 * (1 - span(a, 20, 330)),
      });
      cardPath(g, w * s, h * s, corner);
      g.fillStyle = band;
      g.fill();
      const lit = 1 - span(a, 0, 240);
      if (lit > 0) {
        g.fillStyle = rad(g, 0, 0, 0, 0, 0, w * 0.6, [
          [0, `rgba(255,240,200,${0.6 * lit})`],
          [1, `rgba(255,240,200,${0.1 * lit})`],
        ]);
        g.fill();
      }
      for (const p of pieces) {
        p.vy += em * 11 * sec;
        p.x += p.vx * sec;
        p.y += p.vy * sec;
        p.a += p.va * sec;
        p.f += p.vf * sec;
        const turn = Math.cos(p.f);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.a);
        putAt(g, turn >= 0 ? p.out : p.inn, 0, 0, {
          sx: 1 + a / 1300,
          sy:
            (1 + a / 1300) *
            Math.sign(turn || 1) *
            Math.max(0.1, Math.abs(turn)),
          o: 1 - span(a, 210, 350),
        });
        g.restore();
      }
    }
    fly.step(sec);
  };
  step(0, 0, 0);
  const painted = frames(f.cv, BURST + 440, step);
  await settle(layer, 180, BURST + 230);
  await painted;
  f.cv.remove();
}
/** "rgba(r,g,b,a)" as a hex, for tone(). */
function hexOf(c) {
  if (c[0] === "#") return c;
  const v = c.match(/[\d.]+/g).slice(0, 3);
  return `#${v.map((q) => (+q).toString(16).padStart(2, "0")).join("")}`;
}

/* ---------- the celebration ---------- */

/** A painted egg standing on 0, and what is left of it when it has opened. */
function paintEgg(B, c, k, design) {
  const A = B * 0.75,
    half = (y) => eggHalf(y) * A,
    side = (y0, y1, n = 24) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const y = Math.sin(lerp(Math.asin(y0), Math.asin(y1), i / n));
        return [half(y), y * B];
      }),
    zig = Array.from({ length: 13 }, (_, i) => {
      const u = i / 6 - 1;
      return [
        u * half(0.02),
        (i % 12 ? (i % 2 ? -0.13 : 0.1) : 0.02) * B + (1 - u * u) * B * 0.05,
      ];
    }),
    size = [A * 2.4, B * 2.2, A * 1.2, B * 2.1, k],
    whole = (g) =>
      poly(g, [
        ...side(-1, 1),
        ...side(-1, 1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ]);
  const all = pic(...size, (g) => {
    g.translate(0, -B);
    whole(g);
    g.clip();
    g.fillStyle = c.base;
    g.fillRect(-A * 1.2, -B * 1.1, A * 2.4, B * 2.2);
    const arc = (y, wide, col, wave = 0, n = 26) => {
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = Math.sin(((i / n) * 2 - 1) * (Math.PI / 2));
        g.lineTo(
          u * half(y),
          y * B + Math.sqrt(1 - u * u) * B * 0.07 + (i % 2 ? wave : -wave) * B,
        );
      }
      g.strokeStyle = col;
      g.lineWidth = B * wide;
      g.stroke();
    };
    g.lineJoin = g.lineCap = "round";
    arc(-0.02, 0.44, c.belt);
    arc(-0.25, 0.035, c.line);
    arc(0.21, 0.035, c.line);
    if (design % 2) arc(-0.02, 0.055, c.line, 0.08);
    else
      for (let i = -3; i <= 3; i++) {
        const u = Math.sin(i * 0.44);
        g.save();
        g.translate(u * half(0), (-0.02 + Math.cos(i * 0.44) * 0.07) * B);
        g.scale(Math.cos(i * 0.44), 1);
        g.strokeStyle = c.line;
        snowflake(g, 0, 0, B * 0.115);
        g.restore();
      }
    arc(-0.5, 0.04, c.line, design % 2 ? 0 : 0.045);
    arc(0.5, 0.04, c.line, design % 2 ? 0.045 : 0);
    g.fillStyle = c.line;
    for (const y of [-0.72, 0.72])
      for (let i = -2; i <= 2; i++) {
        disc(g, Math.sin(i * 0.55) * half(y), (y + 0.05) * B, B * 0.035);
        g.fill();
      }
    g.fillStyle = rad(g, -A * 0.35, -B * 0.45, 0, 0, 0, B * 1.08, [
      [0, "rgba(255,255,255,.62)"],
      [0.3, "rgba(255,255,255,.12)"],
      [0.6, "rgba(40,20,6,.06)"],
      [1, "rgba(40,20,6,.62)"],
    ]);
    g.fillRect(-A * 1.2, -B * 1.1, A * 2.4, B * 2.2);
    g.fillStyle = "rgba(255,255,255,.7)";
    disc(g, -A * 0.44, -B * 0.5, A * 0.08, B * 0.12, 0.5);
    g.fill();
  });
  const part = (top) => (g) => {
    g.save();
    g.translate(0, -B);
    // The inside, seen past the broken edge.
    disc(g, 0, B * 0.04, half(0.03) * 0.97, B * 0.15);
    g.fillStyle = lin(g, 0, -B * 0.1, 0, B * 0.2, [
      [0, "#b3946a"],
      [1, "#f4e6c8"],
    ]);
    g.fill();
    const edge = side(0.02, top ? -1 : 1);
    poly(g, [...zig, ...edge, ...[...edge].reverse().map(([x, y]) => [-x, y])]);
    g.save();
    g.clip();
    g.translate(0, B);
    putAt(g, all, 0, 0);
    g.restore();
    g.beginPath();
    for (const p of zig) g.lineTo(...p);
    g.lineJoin = "round";
    g.strokeStyle = "#a48a62";
    g.lineWidth = B * 0.06;
    g.stroke();
    g.strokeStyle = "#fffaec";
    g.lineWidth = B * 0.042;
    g.stroke();
    g.restore();
  };
  return {
    all,
    top: pic(...size, part(true)),
    low: pic(...size, part(false)),
    zig,
    B,
  };
}

/** The chick, looking to the right, its feet (drawn apart) at 0; s is its height. */
function paintChick(s, scarf, k) {
  const down = (g, n, x, y, rx, ry, spread) => {
    g.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU),
        q = Math.sqrt(Math.random()),
        px = x + Math.cos(a) * rx * q,
        py = y + Math.sin(a) * ry * q,
        lit = -Math.cos(a) * q * 0.5 - Math.sin(a) * q * 0.7 + rnd(-0.3, 0.3),
        l = s * rnd(0.03, 0.06);
      g.strokeStyle =
        lit > 0.35
          ? "rgba(255,246,206,.75)"
          : lit > -0.15
            ? "rgba(240,210,136,.6)"
            : "rgba(172,126,56,.5)";
      g.lineWidth = s * rnd(0.007, 0.015);
      const b = Math.atan2(Math.sin(a) * q + 0.5, Math.cos(a) * q * spread);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l);
      g.stroke();
    }
  };
  const YOLK = [
    [0, "#fdf0bf"],
    [0.4, "#eed08a"],
    [0.78, "#cfa250"],
    [1, "#94692e"],
  ];
  const body = pic(s * 1.4, s * 1.3, s * 0.7, s * 1.15, k, (g) => {
    // A tail of two tufts, then the round of the body with the head on it.
    g.fillStyle = "#c79a4c";
    for (const a of [0.5, 0.2]) {
      g.save();
      g.translate(-s * 0.36, -s * 0.4);
      g.rotate(a);
      disc(g, -s * 0.09, 0, s * 0.11, s * 0.045);
      g.fill();
      g.restore();
    }
    g.fillStyle = rad(g, -s * 0.12, -s * 0.5, 0, 0, -s * 0.34, s * 0.48, YOLK);
    disc(g, 0, -s * 0.36, s * 0.41, s * 0.33);
    g.fill();
    down(g, 420, 0, -s * 0.35, s * 0.42, s * 0.33, 1);
    g.fillStyle = rad(g, 0, -s * 0.84, 0, s * 0.07, -s * 0.7, s * 0.35, YOLK);
    disc(g, s * 0.07, -s * 0.7, s * 0.3, s * 0.285);
    g.fill();
    down(g, 300, s * 0.07, -s * 0.7, s * 0.31, s * 0.29, 1);
    // The scarf in the band colour, knitted.
    const wrap = (wide, c) => {
      g.strokeStyle = c;
      g.lineWidth = s * wide;
      g.beginPath();
      g.ellipse(
        s * 0.05,
        -s * 0.54,
        s * 0.275,
        s * 0.1,
        0.05,
        0.12,
        Math.PI - 0.05,
      );
      g.stroke();
    };
    wrap(0.115, tone(scarf, -0.45));
    wrap(0.09, scarf);
    for (let i = 0; i < 15; i++) {
      const a = lerp(0.2, Math.PI - 0.15, i / 14),
        x = s * 0.05 + Math.cos(a) * s * 0.275,
        y = -s * 0.54 + Math.sin(a) * s * 0.105;
      g.strokeStyle = i % 5 < 2 ? "#fff0cf" : tone(scarf, 0.3);
      g.lineWidth = s * 0.014;
      g.beginPath();
      g.moveTo(x - s * 0.008, y - s * 0.034);
      g.lineTo(x + s * 0.008, y + s * 0.034);
      g.stroke();
    }
    g.save();
    g.translate(s * 0.17, -s * 0.43);
    g.rotate(0.14);
    g.fillStyle = lin(g, 0, 0, 0, s * 0.2, [
      [0, tone(scarf, -0.3)],
      [0.3, scarf],
      [1, tone(scarf, -0.15)],
    ]);
    g.beginPath();
    g.roundRect(-s * 0.05, -s * 0.02, s * 0.1, s * 0.19, s * 0.015);
    g.fill();
    g.fillStyle = "#fff0cf";
    g.fillRect(-s * 0.05, s * 0.1, s * 0.1, s * 0.025);
    g.restore();
    // Face: two shining eyes, a blush, and the beak between them.
    for (const [x, z] of [
      [0.075, 1],
      [0.285, 0.86],
    ]) {
      g.fillStyle = "#1d1310";
      disc(g, x * s, -s * 0.735, s * 0.034 * z, s * 0.042);
      g.fill();
      g.fillStyle = "#ffffff";
      disc(g, x * s - s * 0.01, -s * 0.75, s * 0.0125);
      g.fill();
      g.fillStyle = "rgba(214,120,96,.35)";
      disc(
        g,
        x * s + (z === 1 ? -0.05 : 0.02) * s,
        -s * 0.665,
        s * 0.04,
        s * 0.025,
      );
      g.fill();
    }
    g.fillStyle = "#8f5a22";
    g.beginPath();
    g.moveTo(s * 0.135, -s * 0.68);
    g.quadraticCurveTo(s * 0.21, -s * 0.6, s * 0.262, -s * 0.675);
    g.fill();
    g.fillStyle = lin(g, 0, -s * 0.74, 0, -s * 0.64, [
      [0, "#eab35c"],
      [1, "#b9782e"],
    ]);
    g.beginPath();
    g.moveTo(s * 0.128, -s * 0.685);
    g.quadraticCurveTo(s * 0.2, -s * 0.765, s * 0.27, -s * 0.68);
    g.quadraticCurveTo(s * 0.2, -s * 0.65, s * 0.128, -s * 0.685);
    g.fill();
  });
  // The wing hangs from 0.
  const wing = pic(s * 0.5, s * 0.5, s * 0.4, s * 0.12, k, (g) => {
    g.beginPath();
    g.moveTo(s * 0.06, -s * 0.03);
    g.bezierCurveTo(
      s * 0.06,
      s * 0.16,
      -s * 0.1,
      s * 0.27,
      -s * 0.31,
      s * 0.22,
    );
    g.bezierCurveTo(
      -s * 0.27,
      s * 0.02,
      -s * 0.12,
      -s * 0.1,
      s * 0.06,
      -s * 0.03,
    );
    g.fillStyle = lin(g, 0, -s * 0.06, -s * 0.12, s * 0.24, [
      [0, "#f7df9f"],
      [0.6, "#dcb465"],
      [1, "#a67a38"],
    ]);
    g.fill();
    g.save();
    g.clip();
    down(g, 110, -s * 0.1, s * 0.08, s * 0.2, s * 0.15, 1);
    g.restore();
  });
  return { body, wing, s };
}
/** A soft Christmas hat, the middle of its fur band at 0. */
const paintSantaHat = (s, c, k) =>
  pic(s * 1.1, s, s * 0.6, s * 0.78, k, (g) => {
    const cone = () => {
      g.beginPath();
      g.moveTo(-s * 0.27, 0);
      g.bezierCurveTo(
        -s * 0.27,
        -s * 0.3,
        -s * 0.12,
        -s * 0.56,
        s * 0.02,
        -s * 0.6,
      );
      g.bezierCurveTo(
        -s * 0.16,
        -s * 0.7,
        -s * 0.36,
        -s * 0.6,
        -s * 0.42,
        -s * 0.36,
      );
      g.bezierCurveTo(
        -s * 0.42,
        -s * 0.72,
        -s * 0.05,
        -s * 0.8,
        s * 0.1,
        -s * 0.58,
      );
      g.bezierCurveTo(s * 0.24, -s * 0.4, s * 0.27, -s * 0.2, s * 0.27, 0);
      g.closePath();
    };
    cone();
    g.fillStyle = lin(g, -s * 0.3, -s * 0.4, s * 0.3, -s * 0.15, [
      [0, tone(c, 0.35)],
      [0.4, c],
      [1, tone(c, -0.5)],
    ]);
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 2 ? "rgba(255,240,226,.14)" : "rgba(20,6,4,.18)";
      g.fillRect(rnd(-0.45, 0.3) * s, rnd(-0.75, 0) * s, s * 0.016, s * 0.008);
    }
    g.restore();
    const fluff = (x, y, q) => {
      g.fillStyle = rad(g, x - q * 0.3, y - q * 0.4, 0, x, y, q, [
        [0, "#fffdf6"],
        [0.6, "#f0e6d2"],
        [1, "rgba(200,184,156,.3)"],
      ]);
      disc(g, x, y, q);
      g.fill();
    };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      fluff(
        -s * 0.42 + Math.cos(a) * s * 0.05,
        -s * 0.34 + Math.sin(a) * s * 0.05,
        s * 0.05,
      );
    }
    fluff(-s * 0.42, -s * 0.34, s * 0.07);
    for (let row = 0; row < 2; row++)
      for (let i = 0; i <= 11; i++) {
        const u = (i / 11) * 2 - 1;
        fluff(
          u * s * 0.3,
          s * (0.04 - row * 0.05 + 0.03 * (1 - u * u)),
          s * rnd(0.052, 0.064),
        );
      }
  });

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 1.5),
    own = [...new Set(bands)],
    B = H * 0.082,
    s = H * 0.17;
  const dyes = [
      ...own.map((b) => ({ base: b, belt: tone(b, -0.3), line: "#fff0cf" })),
      { base: "#efe0c0", belt: "#2f6b56", line: "#c8a766" },
      { base: "#7f9aa6", belt: "#efe0c0", line: "#4d6b7a" },
      { base: "#2f6b56", belt: "#1f4f3f", line: "#f1dfb4" },
      { base: "#efe0c0", belt: own[0], line: tone(own[0], -0.35) },
    ],
    eggs = dyes.map((c, i) => paintEgg(B, c, k, i)),
    chicks = own.map((b) => paintChick(s, b, k)),
    hats = ["#8c3a40", "#2f6b56", "#5c7f90"].map((c) =>
      paintSantaHat(s * 0.74, c, k),
    ),
    bits = paintBits(
      H * 0.017,
      ["#f3e6cc", own[0], "#7f9aa6", "#f8eedb", own.at(-1), "#3f7a62"],
      k,
    ),
    shade = groundShadow(H * 0.06, H * 0.013, k, 0.5),
    fly = tumbling(g, H),
    GROUND = H * 0.93;
  const plume = pic(H * 0.07, H * 0.04, H * 0.035, H * 0.02, k, (q) => {
    q.lineCap = "round";
    for (let i = 0; i < 110; i++) {
      const u = rnd(-1, 1),
        m = i % 2 ? 1 : -1;
      q.strokeStyle = pick(["#fff3cc", "#f2d998", "#ffffff"]);
      q.globalAlpha = rnd(0.6, 1);
      q.lineWidth = H * 0.0013;
      q.beginPath();
      q.moveTo(u * H * 0.024, u * u * H * 0.005);
      q.quadraticCurveTo(
        u * H * 0.03,
        m * H * 0.006,
        (u * 0.032 + 0.006) * H,
        m * H * 0.013 * (1 - u * u * 0.7),
      );
      q.stroke();
    }
  });
  // Straw along the foot of the stage, thick in front.
  const straw = (from, to, n, y0) =>
    pic(W, H * 0.2, 0, 0, k, (q) => {
      q.fillStyle = lin(q, 0, y0, 0, H * 0.16, [
        [0, "rgba(104,78,36,0)"],
        [0.4, "rgba(104,78,36,.92)"],
        [1, "#4c3817"],
      ]);
      q.fillRect(0, y0, W, H * 0.2);
      q.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const v = i / n,
          x = rnd(-0.02, 1.02) * W,
          y = lerp(from, to, v) * H + rnd(0, 0.012) * H,
          a = rnd(-0.55, 0.55) + (i % 7 ? 0 : rnd(-0.8, 0.8)),
          l = H * rnd(0.03, 0.085);
        for (const [dy, c, z] of [
          [0.0022, "rgba(46,30,8,.5)", 1.2],
          [0, pick(["#a5854a", "#c4a565", "#dcc48a", "#8d6e39", "#efdfae"]), 1],
        ]) {
          q.strokeStyle = c;
          q.lineWidth = H * 0.0032 * z;
          q.beginPath();
          q.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l + dy * H);
          q.quadraticCurveTo(
            x,
            y - H * 0.006 + dy * H,
            x + Math.cos(a) * l,
            y + Math.sin(a) * l + dy * H,
          );
          q.stroke();
        }
      }
    });
  const back = straw(0.035, 0.1, 420, H * 0.03),
    fore = straw(0.03, 0.14, 420, H * 0.035);
  const n = clamp(Math.round(W / (H * 0.2)), 6, 10),
    all = Array.from({ length: n }, (_, i) => {
      const u = ((i + 0.5) / n) * 2 - 1,
        way = u < 0 ? 1 : -1;
      return {
        x: W * (0.5 + u * 0.48),
        y: GROUND + (i % 2 ? H * 0.012 : -H * 0.012),
        egg: eggs[i % eggs.length],
        chick: chicks[i % chicks.length],
        hat: hats[i % hats.length],
        way: i % 3 === 1 ? -way : way,
        // Down it comes, from the middle outwards, bounces, and soon there is a knock.
        t0: 20 + Math.abs(u) * 190 + (i % 2) * 90,
        t1: 560 + Math.abs(u) * 260 + (i % 2) * 130,
        z: i % 2 ? 1.07 : 0.95,
        ph: rnd(0, TAU),
        spin: rnd(-1, 1),
      };
    }),
    feathers = Array.from({ length: 22 }, () => ({
      x: rnd(0, W),
      y: rnd(-0.1, 0.5) * H,
      t0: rnd(150, 900),
      v: rnd(0.09, 0.2) * H,
      ph: rnd(0, TAU),
      z: rnd(0.7, 1.3),
    }));
  const HOP = 285;
  const drawChick = (c, x, y, a, air, sq) => {
    const { body, wing } = c.chick;
    g.save();
    g.translate(x, y);
    g.scale(c.way * c.z * (1 - sq * 0.7), c.z * (1 + sq));
    // Its feet, tucked back in the air.
    g.strokeStyle = "#b9782e";
    g.lineCap = "round";
    g.lineWidth = s * 0.028;
    for (const q of [-0.1, 0.12]) {
      const fx = q * s - air * s * 0.07,
        fy = -air * s * 0.03;
      g.beginPath();
      g.moveTo(q * s, -s * 0.1);
      g.lineTo(fx, fy);
      for (const e of [-0.055, 0.02, 0.085]) {
        g.moveTo(fx, fy);
        g.lineTo(fx + e * s, fy + s * 0.018 + air * s * 0.05);
      }
      g.stroke();
    }
    g.rotate(a);
    putAt(g, body, 0, 0);
    putAt(g, wing, -s * 0.06, -s * 0.45, {
      a: air * (0.75 + 0.55 * Math.sin(c.age / 28)),
    });
    putAt(g, c.hat, s * 0.05, -s * 0.925, { a: -0.14 - air * 0.1 + sq * 0.5 });
    g.restore();
  };
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    const low =
      (1 - easeOut(span(t, 0, 240))) * H * 0.2 + (1 - out) ** 2 * H * 0.34;
    putAt(g, back, 0, GROUND - H * 0.075 + low);
    for (const q of feathers) {
      const a = t - q.t0;
      if (a < 0) continue;
      putAt(
        g,
        plume,
        q.x + Math.sin(a / 330 + q.ph) * H * 0.03,
        q.y + (a / 1000) * q.v,
        {
          a: Math.sin(a / 330 + q.ph + 1) * 0.6,
          sx: q.z,
          o: Math.min(1, a / 250) * out,
        },
      );
    }
    for (const c of all) {
      const a = t - c.t0;
      if (a < 0) continue;
      const y0 = c.y + low,
        // It falls, bounces twice, and rocks.
        drop = span(a, 0, 260),
        hop = span(a, 260, 420),
        hop2 = span(a, 420, 500),
        high =
          a < 260
            ? (1 - drop * drop) * H * 1.05
            : H * (0.075 * 4 * hop * (1 - hop) + 0.018 * 4 * hop2 * (1 - hop2)),
        since = t - c.t1,
        knock =
          Math.sin(t / 21) * 0.09 * span(since, -170, 0) +
          Math.sin(a / 70) * 0.13 * Math.exp(-Math.max(0, a - 260) / 170);
      putAt(g, shade, c.x, y0 + H * 0.004, {
        sx: c.z * (1 - 0.6 * Math.min(1, high / (H * 0.5))),
        o: (1 - Math.min(1, high / (H * 0.6))) * out,
      });
      if (since < 0) {
        const flat =
          a > 250 && a < 320 ? Math.sin(((a - 250) / 70) * Math.PI) * 0.12 : 0;
        g.save();
        g.translate(c.x, y0 - high);
        g.rotate(knock + c.spin * (1 - drop) * 3);
        g.scale(c.z * (1 + flat), c.z * (1 - flat));
        putAt(g, c.egg.all, 0, 0);
        // The first crack.
        if (since > -190) {
          g.translate(0, -B);
          g.lineJoin = "round";
          for (const [w, col] of [
            [0.05, "rgba(255,250,236,.9)"],
            [0.026, "#4a2f18"],
          ]) {
            g.strokeStyle = col;
            g.lineWidth = B * w;
            trace(g, c.egg.zig, span(since, -190, -40));
          }
        }
        g.restore();
        continue;
      }
      if (!c.open) {
        c.open = true;
        fly.add({
          p: c.egg.top,
          x: c.x,
          y: y0 - B * 0.4,
          vx: -c.way * H * rnd(0.12, 0.4),
          vy: -H * rnd(1.25, 1.75),
          a: 0,
          va: -c.way * rnd(3, 6),
          f: 0,
          vf: 0,
          z: c.z,
          life: 1.5,
        });
        for (let i = 0; i < 15; i++) {
          const b = rnd(-2.7, -0.44),
            v = H * rnd(0.7, 1.95);
          fly.add({
            p: bits[i % bits.length],
            x: c.x + rnd(-1, 1) * B * 0.5,
            y: y0 - B,
            vx: Math.cos(b) * v * 0.45,
            vy: Math.sin(b) * v,
            z: rnd(0.45, 1.2),
            life: rnd(0.9, 1.5),
          });
        }
      }
      c.age = since;
      // Up out of the shell first, then off it goes, hop after hop.
      const first = 340,
        up = span(since, 0, first);
      let x = c.x,
        y = y0,
        air,
        sq = 0,
        lean = 0;
      if (up < 1) {
        air = Math.sin(Math.PI * up);
        x += c.way * smooth(up) * s * 0.62;
        y -= air * H * 0.17 + (1 - up) * B * 0.55;
        sq = 0.14 * Math.cos(up * TAU) * (1 - up);
        lean = -0.12 * air;
      } else {
        const m = (since - first) / HOP,
          q = m % 1,
          // A moment on the ground between hops.
          e = span(q, 0.16, 1);
        air = Math.sin(Math.PI * e);
        x += c.way * (s * 0.62 + (Math.floor(m) + smooth(e)) * s * 0.4);
        y -= air * H * (0.05 + 0.03 * (Math.floor(m + c.ph) % 2));
        sq = q < 0.16 ? -0.13 * Math.sin((q / 0.16) * Math.PI) : 0.05 * air;
        lean = -0.1 * Math.cos(Math.PI * e) * air;
      }
      putAt(g, shade, x, y0 + H * 0.004, { sx: 1 - 0.35 * air, o: out * 0.9 });
      const chick = () => drawChick(c, x, y, lean, air, sq);
      // Until it is over the edge it is still inside the shell.
      if (up < 0.5) {
        g.save();
        g.beginPath();
        g.rect(x - H, 0, H * 2, y0 - B * 0.72 * c.z);
        g.clip();
        chick();
        g.restore();
      }
      putAt(g, c.egg.low, c.x, y0, {
        sx: c.z,
        a: Math.sin(since / 60) * 0.12 * Math.exp(-since / 260),
      });
      if (up >= 0.5) chick();
    }
    fly.step(sec, 2.3, out);
    putAt(g, fore, 0, GROUND - H * 0.022 + low);
  });
}

export const reveal = { carry, exit, color, cheer, gap: 140 };
