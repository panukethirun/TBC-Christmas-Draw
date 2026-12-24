// Guiding stars for 2 to 5 numbers. Each comes to its own number from another side of the sky,
// one after another, and no two are alike: starKinds.js has their shapes, trails and
// ways of flying. At rest a star opens its light downwards, and in it the number takes shape,
// a constellation of small stars like it (starDigits.js).
import {
  clamp,
  easeInOut,
  easeOut,
  mixUp,
  paintGlow,
  rnd,
  TAU,
} from "../paintKit.js";
import { layer, lerp, number, play, smooth, span } from "./kit.js";
import { drawStar, OPEN, paintBeam, paintGlint } from "./star.js";
import { starNumber } from "./starDigits.js";
import { KINDS, tinted, WHITE } from "./starKinds.js";
import { stardust } from "./starReveal.js";

const UP = -TAU / 4;

/**
 * Where the stars come from: a different side for each, none from close by its place. Only the
 * first comes from below, as later ones would cross numbers that are already lit.
 */
function entrances(stars, W, H) {
  const away = (o, p) => Math.hypot(p.x - o.x, (p.y - o.y) * 1.3),
    crystal = stars.some((o) => o.kind.id === "crystal"),
    first = Math.min(...stars.map((o) => o.hit)),
    sides = mixUp(
      [
        ["side", -0.12, rnd(-0.1, 0.05)],
        ["side", 1.12, rnd(-0.1, 0.05)],
        ["side", -0.12, rnd(0.3, 0.42)],
        ["side", 1.12, rnd(0.3, 0.42)],
        ["low", -0.1, rnd(0.8, 0.98)],
        ["low", 1.1, rnd(0.8, 0.98)],
        ["top", rnd(0.2, 0.4), -0.2],
        ["top", rnd(0.6, 0.8), -0.2],
      ].map(([from, x, y]) => ({ from, x: x * W, y: y * H })),
    );
  let before = null;
  for (const o of [...stars].sort((a, b) => a.hit - b.hit)) {
    // Snow sinks from above, and has that side to itself.
    const snow = o.kind.id === "crystal",
      open = sides.filter(({ from }) =>
        snow
          ? from === "top"
          : from === "side" ||
            (from === "top" && !crystal) ||
            (from === "low" && o.hit === first),
      ),
      far = open.filter((q) => away(o, q) > W * (snow ? 0.15 : 0.4)),
      // From the other half of the sky than the one before it, where it can.
      p =
        far.find((q) => before && q.x < W / 2 !== before.x < W / 2) ??
        far[0] ??
        open.reduce((a, b) => (away(o, b) > away(o, a) ? b : a));
    sides.splice(sides.indexOf(p), 1);
    o.from = [p.x, p.y];
    before = p;
  }
}

export async function scene(c) {
  const { W, H, D, n, texts, len } = c;
  // The figures are painted from the type and measured once, so it has to be there first.
  await Promise.race([
    document.fonts.load("800 100px Manrope", "0123456789"),
    c.wait(200),
  ]);
  const { root, k, live } = layer(c);
  const sky = c.el("div", "", root);
  sky.style.cssText =
    "position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at 50% 0,#123447,#07171a 75%)";

  // Four and five take two lines, the lower ones in the gaps between the upper ones.
  const two = c.rows > 1,
    step = two ? (W * 0.92) / (n + 0.6) : W * (n === 2 ? 0.4 : 0.31),
    size = Math.min(
      H * (two ? 0.19 : n === 2 ? 0.3 : 0.25),
      c.fit(step * (two ? 1.75 : 0.98)),
    ),
    S = Math.min(H * (two ? 0.074 : 0.1), step * 0.3),
    HIGH = H * (two ? 0.265 : 0.4), // a star above its number
    L = H * (two ? 0.5 : 0.72),
    // The light is a little wider than the number it falls on.
    wide = Math.min(1, (size * len * 0.62 * 0.6) / (OPEN * HIGH));

  // The timing: a star flies in, opens its light, and sends the stars of each digit.
  const pace = Math.min(1, D / 3200),
    FLY = 1150 * pace,
    BEAM = 320 * pace,
    NEXT = 95 * pace, // from digit to digit
    first = FLY + BEAM + 40 * pace,
    // The last number is whole for a moment before the scene ends.
    last = D - 800 * pace - NEXT * (len - 1);

  const glint = paintGlint(H * 0.03, k * 2, KINDS[0].tones),
    glow = paintGlow(H * 0.05, WHITE, 1),
    beam = [paintBeam(L), paintBeam(L)],
    kinds = mixUp([...KINDS]),
    order = mixUp(texts.map((_, i) => i)),
    tilt = Math.random() < 0.5 ? 1 : -1;

  const lights = texts.map((_, i) =>
    beam.map((b) => {
      const p = tinted(b, WHITE);
      root.append(p.cv);
      return p;
    }),
  );
  const back = live();
  const stars = texts.map((text, i) => {
    const kind = kinds[i],
      at = two ? c.spot(i).k * 2 + c.line(i) : i,
      x = W / 2 + (at - (n - 1) / 2) * step,
      y =
        H *
        (two
          ? c.line(i)
            ? 0.545
            : 0.15
          : 0.265 + tilt * (i % 2 ? 0.025 : -0.025)),
      hit = lerp(first, last, order.indexOf(i) / (n - 1)),
      num = number(
        c,
        root,
        x,
        y + HIGH,
        size,
        // Only its place counts: the figures are painted over it.
        "color:transparent;text-shadow:0 0 0 transparent",
      );
    const spans = [...text].map((d) => {
      const s = c.el("span", "", num, d);
      s.style.cssText = "display:inline-block";
      return s;
    });
    for (const { cv } of lights[i])
      cv.style.cssText = `position:absolute;left:${x - L * OPEN * wide}px;top:${y}px;width:${L * OPEN * wide * 2}px;height:${L}px;transform-origin:50% 0;opacity:0`;
    c.final(i, num, { reveal: "star" });
    // For starReveal.js: once go is set, the star and its beam are drawn there. It gets the
    // pictures by reference, and with them the star's own way of moving.
    const rv = (num.rv = Object.assign(kind.paint(S, k), {
      go: false,
      t: 0,
      END: { x, y },
      NY: y + HIGH,
      L,
      beam: lights[i][0],
      wide,
      rgb: kind.rgb,
      tones: kind.tones,
    }));
    return {
      kind,
      x,
      y,
      ny: y + HIGH,
      rv,
      num,
      spans,
      text,
      hit,
      bits: kind.bits(H, k),
      lit: spans.map((_, j) => hit + j * NEXT),
      burst: spans.map(() => false),
      come: hit - BEAM,
      go: hit - BEAM - FLY,
      owed: 0,
      ph: rnd(0, 900),
      motes: Array.from({ length: Math.round(90 / n) }, () => ({
        u: rnd(-0.85, 0.85),
        q: rnd(0.1, 1),
        sp: rnd(0.04, 0.12),
        ph: rnd(0, TAU),
        s: H * rnd(0.002, 0.005),
      })),
    };
  });
  entrances(stars, W, H);
  const front = live();
  for (const o of stars) {
    const box = c.rel(o.num);
    o.slot = o.spans.map(
      (s) => box.x - box.w / 2 + s.offsetLeft + s.offsetWidth / 2,
    );
    o.figures = o.rv.figures = starNumber({
      kind: o.kind,
      star: o.bits[1],
      text: o.text,
      at: o.slot.map((x) => x - o.x),
      F: size,
      k,
      high: HIGH,
      pace,
    });
    o.side = Math.sign(o.x - o.from[0]) || 1;
    [o.px, o.py] = o.from;
    if (o.rv.tail) o.rv.tail.a = Math.atan2(o.from[1] - o.y, o.from[0] - o.x);
  }
  const place = (o, t) =>
    o.kind.fly(clamp((t - o.go) / FLY, 0, 1), o.from, [o.x, o.y], o.side, H);

  // Three depths of stars; the nearest are large enough to show their rays.
  const far = Array.from({ length: 190 }, (_, i) => ({
    x: rnd(0, 1) * W,
    y: rnd(0, 1) ** 1.25 * H,
    near: i < 16 ? 1 : i < 70 ? 0.55 : 0.25,
    s: H * (i < 16 ? rnd(0.011, 0.02) : i < 70 ? rnd(0.003, 0.0045) : 0.0022),
    ph: rnd(0, TAU),
    sp: rnd(2.2, 6),
    big: i < 16,
  }));
  const dust = stardust(H * 0.055);
  /** A grain of a star's dust: a picture of its own kind now and then. */
  const grain = (o, x, y, vx, vy, s, life) => {
    const { flakes = 0.12 } = o.kind,
      own = Math.random() < flakes;
    dust.add({
      x,
      y,
      vx,
      vy,
      s: own ? Math.max(s * 2.4, H * 0.011) : s,
      p: o.bits[own ? 1 : 0],
      life: own ? life * 1.4 : life,
    });
  };

  const soon = [...stars].sort((a, b) => a.hit - b.hit);
  await play({ D, root, wait: c.wait }, (t, dt, sec) => {
    const night = smooth(span(t, 0, 420 * pace)),
      flick = 0.94 + 0.06 * Math.sin(t / 47) * Math.sin(t / 83);
    sky.style.opacity = night;
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    g.globalCompositeOperation = f.globalCompositeOperation = "lighter";

    for (const s of far) {
      const tw = 0.5 + 0.5 * Math.sin((t / 1000) * s.sp + s.ph),
        r = s.big ? s.s * (0.75 + 0.5 * tw) : s.s;
      g.globalAlpha = night * (0.28 + 0.72 * tw * tw) * (0.45 + 0.55 * s.near);
      g.drawImage((s.big ? glint : glow).cv, s.x - r, s.y - r, r * 2, r * 2);
    }

    // A figure is painted in each frame, those that are wanted first at the front.
    soon.find((o) => !o.ready && !(o.ready = !o.figures.paint()));
    f.globalCompositeOperation = "source-over";
    f.globalAlpha = 1;
    for (const o of stars) {
      o.rv.since = t - o.hit;
      if (o.rv.go || t < o.hit) continue;
      f.save();
      f.translate(o.x, o.ny);
      o.figures.draw(f, t - o.hit);
      f.restore();
    }
    f.globalCompositeOperation = "lighter";

    stars.forEach((o, i) => {
      const { kind, rv } = o;
      rv.t = t + o.ph;
      if (t < o.go) return;
      const [x, y] = place(o, t),
        moved = Math.hypot(x - o.px, y - o.py),
        flown = span(t, o.go, o.come),
        halo = o.bits[0];

      // The beam grows out of the star, then breathes: one set of shafts fades into another.
      const open = easeOut(span(t, o.come - 40 * pace, o.hit + 60 * pace));
      if (open > 0) {
        const mix = 0.5 + 0.5 * Math.sin(t / 420 + o.ph);
        lights[i].forEach(({ cv }, j) => {
          cv.style.transform = `rotate(${Math.sin(t / 700 + j * 2 + o.ph) * 0.012}rad) scale(${0.35 + 0.65 * open},${open})`;
          cv.style.opacity = rv.go
            ? 0
            : (j ? mix : 1 - mix) * flick * (0.4 + 0.6 * open) * 1.2;
        });
        if (!rv.go)
          for (const m of o.motes) {
            m.q += m.sp * sec;
            if (m.q > 1) m.q = 0.1;
            if (m.q > open) continue;
            const d = m.q * L;
            f.globalAlpha =
              open *
              (1 - m.q) *
              (1 - m.u * m.u) *
              (0.35 + 0.65 * Math.sin(t / 260 + m.ph) ** 2);
            f.drawImage(
              halo.cv,
              o.x + m.u * OPEN * wide * d - m.s,
              o.y + d - m.s,
              m.s * 2,
              m.s * 2,
            );
          }
      }

      // It grows as it comes nearer, swells as it comes to rest, and once more when its
      // number is lit.
      const rest = span(t, o.come - 60 * pace, o.come + 420 * pace),
        scale =
          lerp(0.6, 1, smooth(flown)) *
          (1 +
            0.4 * Math.sin(Math.PI * rest) ** 2 * (1 - rest * 0.4) +
            0.12 *
              Math.sin(Math.PI * span(t, o.lit.at(-1), o.lit.at(-1) + 300)));

      // The tail: light that lingers where the star has just been, and dust that sinks.
      if (moved > 0.2)
        for (let j = 26; j > 0; j--) {
          const q = 1 - j / 27,
            past = t - j * 9;
          if (past < o.go) continue;
          const [tx, ty] = place(o, past);
          if (Math.hypot(tx - x, ty - y) < 1) continue;
          const r = S * (0.12 + 0.34 * q);
          g.globalAlpha = 0.24 * q ** 1.4 * night * kind.tail;
          g.drawImage(halo.cv, tx - r, ty - r, r * 2, r * 2);
        }
      o.owed += Math.min(26, moved / (H * 0.0045)) * kind.shed;
      for (; o.owed > 1; o.owed--) {
        const b = Math.random();
        let dx = S * 0.15 * rnd(-1, 1),
          dy = S * 0.15 * rnd(-1, 1),
          loose = 1;
        if (rv.moonAt && o.owed % 3 > 0.6) {
          // A thread from each moon.
          const m = Math.random() < 0.5 ? 0 : 1;
          [dx, dy] = rv.moonAt(m, rv.t - (1 - b) * dt);
          dx *= scale;
          dy *= scale;
          loose = 0.12;
        }
        grain(
          o,
          lerp(o.px, x, b) + dx,
          lerp(o.py, y, b) + dy,
          ((x - o.px) * rnd(0.4, 2.4) + rnd(-1, 1) * H * 0.02) * loose,
          ((y - o.py) * rnd(0.4, 2.4) + rnd(0, 1) * H * 0.05) * loose,
          H * rnd(0.0024, 0.0062),
          rnd(0.35, 1.15),
        );
      }
      // Snow goes on falling from the crystal, and the comet's tail turns upwards.
      if (
        kind.id === "crystal" &&
        flown === 1 &&
        !rv.go &&
        Math.random() < sec * 9
      )
        grain(
          o,
          x + S * rnd(-0.7, 0.7),
          y + S * rnd(0, 0.5),
          rnd(-1, 1) * H * 0.03,
          H * 0.04,
          H * 0.005,
          rnd(0.7, 1.3),
        );
      if (rv.tail) {
        const back = Math.atan2(o.py - y, o.px - x),
          home = UP - o.side * 0.62,
          to = moved > 0.6 && flown < 0.8 ? back : home,
          turn = Math.atan2(Math.sin(to - rv.tail.a), Math.cos(to - rv.tail.a));
        rv.tail.a += turn * Math.min(1, sec * 9);
        rv.tail.len = lerp(1.35, 0.72, easeInOut(span(t, o.go, o.come + 200)));
      }
      if (kind.rolls)
        rv.roll = o.side * kind.rolls * TAU * (easeOut(flown) - 1);
      [o.px, o.py] = [x, y];

      // On the lower canvas, so that it passes behind the numbers.
      g.globalAlpha = 1;
      if (!rv.go) drawStar(g, rv, x, y, scale * flick, rv.t, night);

      o.lit.forEach((at, j) => {
        // Its dust flies when the figure is there.
        if (t >= at + o.figures.pop && !o.burst[j]) {
          o.burst[j] = true;
          for (let m = 0; m < 18; m++) {
            const a = rnd(0, TAU),
              v = size * rnd(0.4, 2.2);
            grain(
              o,
              o.slot[j] + Math.cos(a) * size * 0.2,
              o.ny + Math.sin(a) * size * 0.28,
              Math.cos(a) * v,
              Math.sin(a) * v,
              H * rnd(0.003, 0.009),
              rnd(0.4, 1),
            );
          }
        }
      });
    });
    dust.step(g, sec);
  });
}
