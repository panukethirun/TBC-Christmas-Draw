// After the page of carol music: the sheet rolls up again from under the number, which stays in
// the air on its five lines and rides them to the centre. For the colour the lines are plucked
// one after another like the strings of a harp: each hums in the band colour and grows thicker,
// until they close into the card. The celebration sends two flowing staves round the card, notes
// and bells dancing along them.
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  pick,
  put,
  rnd,
  TAU,
} from "../paintKit.js";
import { clef, GAP, ROLL_MS } from "./carol.js";
import { hexOf, onStage, paintFigures } from "./jarReveal.js";
import {
  BRASS,
  disc,
  easeBack,
  lerp,
  lin,
  pic,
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

const CREAM = "#fff4dc",
  LINE = "#e9d8ae"; // the lines off the page, a pale brass

/** A line from x0 to x1 that swings by `swing` about y, still at both ends. */
const string = (g, x0, x1, y, swing, waves = 1) => {
  const N = swing ? 40 : 1;
  for (let i = 0; i <= N; i++) {
    const v = i / N,
      dy = swing ? Math.sin(Math.PI * waves * v) * swing : 0;
    if (i) g.lineTo(lerp(x0, x1, v), y + dy);
    else g.moveTo(x0, y);
  }
};

/** The staff behind a number on its own: the lines' gap, their swing and the clef. */
function staff(f, half, sign) {
  const { g, em } = f;
  return ({ gap, hum, t, o = 1, clefY = 0, clefO = o, reach = half }) => {
    g.save();
    g.globalAlpha *= o;
    g.strokeStyle = LINE;
    g.lineWidth = em * 0.0125;
    g.beginPath();
    for (let i = -2; i <= 2; i++)
      string(
        g,
        -reach,
        reach,
        i * gap,
        Math.sin(t * 0.055 + i * 1.3) * hum * em,
        2 + (Math.abs(i) % 2),
      );
    g.stroke();
    g.restore();
    putAt(g, sign, -half + em * 0.23, gap + clefY, {
      sx: gap / sign.gap,
      a: clefY / em / 3,
      o: clefO,
    });
  };
}
const paintClef = (gap, k) => {
  const z = gap / GAP,
    s = pic(gap * 5, gap * 10, gap * 2.5, gap * 6, k, (g) => {
      g.scale(z, z);
      clef(g, 0, 0, LINE);
    });
  s.gap = gap;
  return s;
};

/** The number in the pale ink it has off the page. */
const inPale = (number) => {
  number.style.setProperty("--look-color", CREAM);
  number.style.setProperty(
    "--look-text-shadow",
    "0 .025em .05em #0000004d, 0 0 .12em #0000001f",
  );
};

function carry(o) {
  const { card, number, finals, ms } = o,
    rv = finals[0]?.rv;
  if (!rv) return void travel(o);
  const f = field(card, number, { pad: { l: 1.2, r: 1.2, t: 0.5, b: 0.5 } }),
    top = field(card, number, { pad: 0.2, front: true }),
    { em, h, k } = f,
    z = (em / rv.fs) * rv.u,
    half = rv.ends[1] * z,
    ink = paintFigures(number, k, CREAM),
    sign = paintClef((h / 5) * 0.96, k),
    lines = staff(f, half, sign),
    holds = [f, top].map((q) => onStage(o, q)),
    flat = [f, top].map((q) => q.g.getTransform()),
    { width, height } = o.scene.getBoundingClientRect();
  travel(o, { peak: 1.1, up: 0.16, at: 0.66 });
  rv.gone = true;
  f.cv.rig = { lines, half };
  let bare = false;
  // Off the page everything on it is pale; on it, still ink.
  const offPage = (i, paint) => {
    const { g } = [f, top][i];
    g.save();
    holds[i]();
    g.beginPath();
    g.rect(rv.edge, -height, width * 2, height * 3);
    g.setTransform(flat[i]);
    g.clip();
    paint(g);
    g.restore();
  };
  const step = (t) => {
    const done = t > ROLL_MS + 40;
    f.wipe();
    const q = easeInOut(span(t, ms * 0.3, ms * 0.9)),
      hum =
        0.03 * Math.sin(Math.PI * span(t, ms * 0.12, ms)) ** 1.4 +
        0.012 * span(t, 0, ms * 0.5) * (1 - span(t, ms * 0.8, ms));
    const draw = () => lines({ gap: lerp(GAP * z, h / 5, q), hum, t });
    if (done) draw();
    else offPage(0, draw);
    if (done && !bare) {
      bare = true;
      inPale(number);
      top.cv.remove();
    } else if (!done) {
      top.wipe();
      offPage(1, (g) => put(g, ink, 0, 0));
    }
  };
  step(0);
  frames(f.cv, ms, step);
}
const exit = (scene, ms) =>
  scene.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
    duration: ms * 0.9,
    fill: "forwards",
  });

/* ---------- the strings ---------- */

const PLUCK = 92, // from one string to the next
  GROW = 520, // a string from its pluck to its full width
  CLOSED = 60 + PLUCK * 4 + GROW;
/** A note on its own, its head at 0, 0, about 3.5 r tall. */
const paintNote = (r, k, c, kind) =>
  pic(r * 7, r * 7, r * 2.4, r * 5.2, k, (g) => {
    const deep = hexOf(tone(c, -0.4)),
      head = (x, y) => {
        g.save();
        g.translate(x, y);
        g.rotate(-0.36);
        g.fillStyle = rad(g, -r * 0.35, -r * 0.35, 0, 0, 0, r * 1.25, [
          [0, hexOf(tone(c, 0.65))],
          [0.45, c],
          [1, deep],
        ]);
        disc(g, 0, 0, r * 1.18, r * 0.86);
        g.fill();
        g.restore();
      },
      stem = (x, y0, y1) => {
        g.fillStyle = lin(g, x - r * 0.12, 0, x + r * 0.12, 0, [
          [0, c],
          [1, deep],
        ]);
        g.fillRect(x - r * 0.12, y1, r * 0.25, y0 - y1);
      };
    g.save();
    g.shadowColor = "rgba(2,16,12,.4)";
    g.shadowBlur = r * 0.3 * k;
    g.shadowOffsetY = r * 0.16 * k;
    stem(r * 1.02, -r * 0.2, -r * 4.3);
    if (kind === "pair") {
      stem(r * 3.6, -r * 0.7, -r * 4.8);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(r * 0.9, -r * 4.4);
      g.lineTo(r * 3.73, -r * 5);
      g.lineTo(r * 3.73, -r * 4.2);
      g.lineTo(r * 0.9, -r * 3.6);
      g.fill();
      head(r * 2.58, -r * 0.5);
    } else if (kind === "flag") {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(r * 0.9, -r * 4.3);
      g.bezierCurveTo(r * 1.2, -r * 3.2, r * 2.8, -r * 3, r * 2.1, -r * 1.2);
      g.bezierCurveTo(r * 2.3, -r * 2.3, r * 1.6, -r * 2.6, r * 0.9, -r * 2.9);
      g.fill();
    }
    head(0, 0);
    g.restore();
    // A small light on the head.
    g.fillStyle = "rgba(255,255,255,.55)";
    disc(g, -r * 0.4, -r * 0.36, r * 0.32, r * 0.14, -0.5);
    g.fill();
  });

async function color({ card, number, layer, band }) {
  layer.style.opacity = 0;
  const old = [...card.querySelectorAll("canvas.cx")].find((e) => e.rig),
    f = field(card, number, { pad: { l: 1.5, r: 1.5, t: 1.6, b: 0.9 } }),
    { g, w, h, em, corner, k } = f,
    half = old?.rig.half ?? w / 2 + em * 0.5,
    lines = staff(f, half, paintClef((h / 5) * 0.96, k)),
    pitch = h / 5;
  // One string, wound like a cello's, as a long picture to be bent slice by slice.
  const N = 54,
    wound = pic(w, pitch + 2, w / 2, pitch / 2 + 1, k, (q) => {
      q.fillStyle = lin(q, 0, -pitch / 2, 0, pitch / 2, [
        [0, tone(band, -0.28)],
        [0.2, tone(band, 0.2)],
        [0.36, tone(band, 0.5)],
        [0.55, band],
        [1, tone(band, -0.34)],
      ]);
      q.fillRect(-w / 2, -pitch, w, pitch * 2);
      q.strokeStyle = tone(band, -0.5, 0.3);
      q.lineWidth = em * 0.006;
      q.beginPath();
      for (let x = -w / 2 - pitch; x < w / 2 + pitch; x += em * 0.026) {
        q.moveTo(x, -pitch / 2 - 1);
        q.lineTo(x + pitch * 0.16, pitch / 2 + 1);
      }
      q.stroke();
    });
  // They are plucked from the lowest up, each at a place of its own.
  const strings = [2, 1, 0, -1, -2].map((row, n) => ({
      row,
      t0: 60 + n * PLUCK,
      at: [-0.3, 0.12, -0.08, 0.3, -0.2][n] * w,
      w: 0.052 + n * 0.006,
      waves: [1, 2, 1, 3, 2][n],
    })),
    kinds = ["one", "flag", "pair", "flag", "one"],
    hop = strings.map((s, n) => ({
      ...s,
      art: paintNote(
        em * 0.062,
        k,
        n % 2 ? CREAM : hexOf(tone(band, 0.3)),
        kinds[n],
      ),
      vx: rnd(-0.7, 0.7) * em,
      a: rnd(-0.3, 0.3),
    }));
  old?.remove();
  inPale(number);
  const step = (t) => {
    f.wipe();
    // What is not yet plucked is still the pale line; the clef leaps off.
    const away = span(t, 0, 330);
    g.save();
    if (t < strings.at(-1).t0 + 120)
      lines({
        gap: pitch,
        hum: 0.003,
        t,
        o: 1 - span(t, strings.at(-1).t0, strings.at(-1).t0 + 110),
        reach: lerp(half, w / 2, easeInOut(span(t, 40, 420))),
        clefY: -(easeOut(away) * 0.9 - away * away * 0.4) * em,
        clefO: 1 - smooth(span(away, 0.4, 1)),
      });
    g.restore();
    const flat = smooth(span(t, CLOSED - 130, CLOSED + 60)),
      shadow = span(t, CLOSED - 320, CLOSED);
    if (shadow) {
      g.save();
      g.globalAlpha = shadow;
      g.shadowColor = "rgba(6,31,26,.45)";
      g.shadowBlur = 0.12 * em * k;
      g.shadowOffsetY = 0.05 * em * k;
      g.fillStyle = band;
      cardPath(g, w - 4, h - 4, corner);
      if (flat) g.fill();
      g.restore();
    }
    g.save();
    // Swinging, they reach over the card's edge a little; at rest they are cut to it.
    const loose = em * 0.12 * (1 - smooth(span(t, CLOSED - 330, CLOSED - 60)));
    cardPath(g, w, h, corner, loose);
    g.clip();
    for (const s of strings) {
      const age = t - s.t0;
      if (age < 0) continue;
      const u = span(age, 0, GROW),
        thick = lerp(em * 0.02, pitch + 1.2, easeInOut(u) ** 0.9),
        amp = em * 0.115 * Math.exp(-age / 210) * (1 - u),
        // The colour runs out along it from where it was plucked.
        run = easeOut(span(age, 0, 150)) * w * 1.1,
        x0 = Math.max(-w / 2, s.at - run),
        x1 = Math.min(w / 2, s.at + run),
        y = s.row * pitch,
        swing = Math.cos(age * s.w) * amp,
        wave = (x) => Math.sin(Math.PI * s.waves * (x / w + 0.5));
      // The blur of its swing on either side.
      if (amp > em * 0.004) {
        g.beginPath();
        for (let i = 0; i <= N; i++) {
          const x = lerp(x0, x1, i / N);
          g.lineTo(x, y + wave(x) * amp + thick / 2);
        }
        for (let i = N; i >= 0; i--) {
          const x = lerp(x0, x1, i / N);
          g.lineTo(x, y - wave(x) * amp - thick / 2);
        }
        g.closePath();
        g.fillStyle = tone(band, 0.25, 0.32);
        g.fill();
      }
      const step = w / N,
        K = wound.cv.width / w;
      for (let i = 0; i < N; i++) {
        const x = -w / 2 + i * step;
        if (x + step < x0 || x > x1) continue;
        g.drawImage(
          wound.cv,
          i * step * K,
          0,
          step * K,
          wound.cv.height,
          x,
          y + wave(x + step / 2) * swing - thick / 2,
          step + 0.6,
          thick,
        );
      }
    }
    if (flat) {
      g.globalAlpha = flat;
      g.fillStyle = band;
      g.fillRect(-w / 2, -h / 2, w, h);
    }
    g.restore();
    for (const s of hop) {
      const v = span(t, s.t0, s.t0 + 620);
      if (v <= 0 || v >= 1) continue;
      putAt(
        g,
        s.art,
        s.at + s.vx * v,
        s.row * pitch - (easeOut(v) * 1.35 + 0.1) * em,
        {
          a: s.a + Math.sin(v * 9) * 0.22,
          sx: easeBack(span(v, 0, 0.3)),
          o: 1 - smooth(span(v, 0.6, 1)),
        },
      );
    }
  };
  step(0);
  const settled = new Promise((r) => setTimeout(r, CLOSED)).then(() =>
    settle(layer, 180, 40),
  );
  await Promise.race([frames(f.cv, CLOSED + 260, step), settled]);
  await settled;
  f.cv.remove();
}

/* ---------- the celebration ---------- */

/** A brass bell with a loop, hung at 0, 0; s tall. Its clapper swings by itself. */
const paintBell = (s, k, c) =>
  pic(s * 1.4, s * 1.5, s * 0.7, s * 0.2, k, (g) => {
    g.strokeStyle = "#8d6c36";
    g.lineWidth = s * 0.06;
    g.beginPath();
    g.arc(0, 0, s * 0.08, 0, TAU);
    g.stroke();
    g.shadowColor = "rgba(2,16,12,.45)";
    g.shadowBlur = s * 0.08 * k;
    g.shadowOffsetY = s * 0.05 * k;
    g.beginPath();
    g.moveTo(-s * 0.1, s * 0.09);
    g.bezierCurveTo(
      -s * 0.36,
      s * 0.16,
      -s * 0.28,
      s * 0.62,
      -s * 0.48,
      s * 0.8,
    );
    g.quadraticCurveTo(0, s * 0.95, s * 0.48, s * 0.8);
    g.bezierCurveTo(s * 0.28, s * 0.62, s * 0.36, s * 0.16, s * 0.1, s * 0.09);
    g.closePath();
    g.fillStyle = lin(g, -s * 0.46, 0, s * 0.46, 0, BRASS);
    g.fill();
    g.shadowColor = "transparent";
    g.save();
    g.clip();
    g.strokeStyle = c;
    g.lineWidth = s * 0.07;
    g.beginPath();
    g.ellipse(0, s * 0.5, s * 0.5, s * 0.1, 0, 0, Math.PI);
    g.stroke();
    g.strokeStyle = "rgba(70,46,12,.5)";
    g.lineWidth = s * 0.03;
    g.beginPath();
    g.ellipse(0, s * 0.72, s * 0.5, s * 0.1, 0, 0, Math.PI);
    g.stroke();
    g.restore();
    disc(g, 0, s * 0.82, s * 0.47, s * 0.075);
    g.fillStyle = "#4d3716";
    g.fill();
  });

function cheer(o) {
  const { g, W, H, cards, bands } = o,
    k = Math.min(devicePixelRatio || 1, 2),
    gap = H * 0.021,
    colours = [CREAM, bands[0], "#9fc4b2", CREAM, bands.at(-1), "#d9bd7c"],
    notes = ["one", "flag", "pair"].flatMap((kind) =>
      colours.map((c) => paintNote(gap * 0.72, k, c, kind)),
    ),
    bells = colours
      .slice(0, 3)
      .map((c, i) =>
        paintBell(gap * 4.4, k, i ? hexOf(tone(c, -0.1)) : "#a5564f"),
      ),
    sign = paintClef(gap, k),
    top = Math.min(...cards.map((c) => c.y - c.h / 2)),
    foot = Math.max(...cards.map((c) => c.y + c.h / 2));
  // One stave over the cards and one under them, each sweeping round their sides.
  const staves = [
    { mid: top * 0.47, dip: H * 0.3, way: 1, ph: 0, t0: 0 },
    {
      mid: lerp(foot, H, 0.52),
      dip: -H * 0.3,
      way: -1,
      ph: 2,
      t0: 130,
    },
  ].map((s, j) => ({
    ...s,
    riders: mixUp(
      Array.from({ length: 15 }, (_, i) => (i % 4 === 3 ? "bell" : "note")),
    ).map((kind, i) => ({
      kind,
      art:
        kind === "bell" ? pick(bells) : notes[(i * 7 + j * 5) % notes.length],
      v: (i + 0.5) / 15,
      step: pick([-1, 0, 1, 2]),
      z: rnd(0.9, 1.35),
      ph: rnd(0, 1),
    })),
  }));
  const yAt = (s, x, t) => {
    const q = Math.abs((x / W - 0.5) * 2);
    return (
      s.mid +
      s.dip * q ** 3.2 +
      Math.sin(x / (W * 0.085) - (s.way * t) / 260 + s.ph) *
        H *
        0.022 *
        (1 + q * 0.7)
    );
  };
  const free = Array.from({ length: 26 }, () => ({
      art: pick(notes),
      x: rnd(0, 1) * W,
      y: H * rnd(0.55, 1.15),
      t0: rnd(200, 1250),
      v: rnd(0.2, 0.42) * H,
      ph: rnd(0, TAU),
      z: rnd(0.6, 1),
    })),
    BEAT = 330;
  party(o, (t, dt, sec, out) => {
    behindCards(g, W, H, cards);
    for (const q of free) {
      const u = span(t, q.t0, q.t0 + 750);
      if (u <= 0 || u >= 1) continue;
      putAt(
        g,
        q.art,
        q.x + Math.sin(u * 6 + q.ph) * H * 0.02,
        q.y - (q.v * (t - q.t0)) / 750,
        {
          a: Math.sin(u * 7 + q.ph) * 0.25,
          sx: q.z * easeOut(span(u, 0, 0.25)),
          o: 0.75 * out * (1 - smooth(span(u, 0.55, 1))),
        },
      );
    }
    for (const s of staves) {
      // Drawn across the stage from one side, and pulled out at the other.
      const a = easeInOut(span(t, s.t0, s.t0 + 520)),
        b = easeInOut(span(t, 1480, 1980)),
        px = (v) => (s.way > 0 ? v : 1 - v) * W * 1.08 - W * 0.04,
        from = Math.min(px(a), px(b)),
        to = Math.max(px(a), px(b));
      if (to - from < 2) continue;
      g.lineWidth = Math.max(1.2, H * 0.0028);
      g.lineCap = "round";
      const n = 70,
        ringing = Math.exp(-((t % BEAT) / 130)) * gap * 0.16;
      for (let l = -2; l <= 2; l++) {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const x = lerp(from, to, i / n);
          g.lineTo(
            x,
            yAt(s, x, t) +
              l * gap +
              Math.sin(x * 0.05 + t * 0.06 + l) * ringing,
          );
        }
        g.strokeStyle = l ? "rgba(244,232,200,.85)" : tone(bands[0], 0.35);
        g.stroke();
      }
      const slope = (x) => Math.atan2(yAt(s, x + 6, t) - yAt(s, x - 6, t), 12);
      // The clef runs ahead.
      const lead = px(Math.min(a, 0.965)),
        cx = clamp(lead, W * 0.035, W * 0.965);
      if (a < 1 || b === 0)
        putAt(g, sign, cx, yAt(s, cx, t) + gap, {
          a: slope(cx) * 0.6,
          sx: 1.1 * easeBack(span(t, s.t0 + 80, s.t0 + 300)),
          o: out,
        });
      for (const q of s.riders) {
        const v = (q.v * 0.94 + (t / 2000) * 0.2 + 0.02) % 1,
          x = px(v);
        const got = span(a - v, 0, 0.08);
        if (got <= 0 || b > v) continue;
        // Every one hops on the beat, each second one off it.
        const beat = ((t / BEAT + (q.ph > 0.5 ? 0.5 : 0)) % 1) + 0,
          jump = Math.sin(Math.PI * beat) ** 0.8,
          land = Math.exp(-beat * 9),
          lean = slope(x),
          y = yAt(s, x, t);
        g.save();
        g.translate(x, y);
        g.rotate(lean * 0.7);
        if (q.kind === "bell") {
          const swing = Math.sin((t / BEAT) * Math.PI + q.ph * 6) * 0.42,
            S = gap * 4.4,
            hang = -gap * 3.2 - jump * gap * 0.7;
          g.translate(0, hang);
          g.rotate(swing);
          g.scale(q.z * easeBack(got), q.z * easeBack(got));
          disc(g, Math.sin(-swing * 1.6) * S * 0.24, S * 0.9, S * 0.1);
          g.fillStyle = "#8d6c36";
          g.fill();
          put(g, q.art, 0, 0);
          // Its sound, in two short arcs.
          const loud = Math.abs(Math.sin((t / BEAT) * Math.PI + q.ph * 6));
          g.strokeStyle = `rgba(255,240,205,${0.7 * loud ** 4})`;
          g.lineWidth = gap * 0.12;
          for (const d of [-1, 1]) {
            g.beginPath();
            g.arc(
              0,
              S * 0.5,
              S * 0.72,
              d > 0 ? -0.35 : Math.PI - 0.35,
              d > 0 ? 0.35 : Math.PI + 0.35,
            );
            g.stroke();
          }
        } else {
          g.translate(0, q.step * gap * 0.5 - jump * gap * 2.2);
          g.rotate(Math.sin((t / BEAT) * Math.PI + q.ph * 6) * 0.16);
          const z = q.z * easeBack(got);
          g.scale(z * (1 + 0.18 * land), z * (1 - 0.2 * land));
          put(g, q.art, 0, 0);
        }
        g.restore();
      }
    }
  });
}

export const reveal = { carry, exit, color, cheer, gap: 140 };
