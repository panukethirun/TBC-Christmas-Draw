// The guiding star: it crosses the night sky shedding dust, comes to rest over the middle and
// opens its light downwards; a spark runs down the beam for each digit and lights it.
import { clamp, easeInOut, easeOut, paintGlow, rnd, TAU } from "../paintKit.js";
import {
  CREAM,
  easeBack,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

const WARM = [
  [0, "rgba(255,255,255,1)"],
  [0.16, "rgba(255,246,222,.85)"],
  [0.45, "rgba(236,222,190,.34)"],
  [0.75, "rgba(150,190,214,.12)"],
  [1, "rgba(120,170,205,0)"],
];
// One ray of light: a needle fading from white through cream to the blue of the sky, or
// through the tones given.
export function ray(g, a, len, w, o, tones = WARM) {
  g.save();
  g.rotate(a);
  g.globalAlpha = o;
  g.fillStyle = lin(g, 0, 0, len, 0, tones);
  g.beginPath();
  g.moveTo(0, -w);
  g.quadraticCurveTo(len * 0.16, -w * 0.32, len, 0);
  g.quadraticCurveTo(len * 0.16, w * 0.32, 0, w);
  g.fill();
  g.restore();
}
const DOWN = TAU / 4;

/** The four long rays, the lower one longest, with the short ones between them. */
export const paintRays = (S, k, tones) =>
  pic(S * 4, S * 5, S * 2, S * 2, k, (g) => {
    g.globalCompositeOperation = "lighter";
    for (const [a, len, w] of [
      [DOWN, 2.75, 0.062],
      [-DOWN, 1.8, 0.06],
      [0, 1.55, 0.055],
      [TAU / 2, 1.55, 0.055],
    ]) {
      ray(g, a, S * len, S * w, 0.95, tones);
      ray(g, a, S * len * 0.55, S * w * 2.4, 0.3, tones);
    }
    for (let i = 0; i < 4; i++)
      ray(g, DOWN / 2 + i * DOWN, S * 0.72, S * 0.036, 0.8);
  });
/** Hair-thin rays all round, turned slowly over the others so the star shimmers. */
export const paintHairs = (S, k, tones) =>
  pic(S * 3, S * 3, S * 1.5, S * 1.5, k, (g) => {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++)
      ray(
        g,
        (i / 46) * TAU + rnd(-0.05, 0.05),
        S * rnd(0.35, i % 5 ? 0.85 : 1.3),
        S * rnd(0.006, 0.014),
        rnd(0.25, 0.65),
        tones,
      );
  });
export const paintCore = (S, k) =>
  pic(S * 4, S * 4, S * 2, S * 2, k, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, S * 2, [
      [0, "rgba(255,240,208,.6)"],
      [0.1, "rgba(246,226,184,.32)"],
      [0.28, "rgba(196,196,178,.12)"],
      [0.6, "rgba(120,170,190,.04)"],
      [1, "rgba(120,170,190,0)"],
    ]);
    g.fillRect(-S * 2, -S * 2, S * 4, S * 4);
    // The faint ring a bright light draws round itself.
    g.fillStyle = rad(g, 0, 0, S * 0.66, 0, 0, S * 0.9, [
      [0, "rgba(214,226,220,0)"],
      [0.5, "rgba(214,226,220,.07)"],
      [1, "rgba(214,226,220,0)"],
    ]);
    g.fillRect(-S, -S, S * 2, S * 2);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, S * 0.27, [
      [0, "#ffffff"],
      [0.42, "#fffdf4"],
      [0.62, "rgba(255,242,212,.72)"],
      [1, "rgba(255,232,186,0)"],
    ]);
    g.fillRect(-S, -S, S * 2, S * 2);
  });
export const paintGlint = (r, k, tones) =>
  pic(r * 2, r * 2, r, r, k, (g) => {
    for (let i = 0; i < 4; i++) ray(g, i * DOWN, r, r * 0.1, 1, tones);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, r * 0.34, [
      [0, "#ffffff"],
      [0.4, "rgba(255,250,236,.8)"],
      [1, "rgba(255,246,222,0)"],
    ]);
    g.fillRect(-r, -r, r * 2, r * 2);
  });

/** How wide the beam opens: half its width at a distance of 1. */
export const OPEN = 0.86;
/** The beam, from its tip at the top: soft at the sides, with finer shafts inside it. */
export function paintBeam(L) {
  const half = L * OPEN,
    k = 240 / L;
  return pic(half * 2, L, half, 0, k, (g) => {
    const { width: w, height: h } = g.canvas,
      img = g.createImageData(w, h),
      wave = [5, 11, 19, 34].map((n) => [n * rnd(0.85, 1.15), rnd(0, TAU)]);
    for (let y = 0; y < h; y++) {
      const far = (y + 1) / h,
        fade = (1 - far) ** 0.85 * (0.46 + 0.3 / (1 + far * 9));
      for (let x = 0; x < w; x++) {
        const u = (x - w / 2) / (far * (w / 2)),
          side = Math.abs(u);
        if (side >= 1) continue;
        let shaft = 0.72;
        for (const [n, p] of wave) shaft += Math.sin(u * n + p) * 0.075;
        const i = (y * w + x) * 4;
        img.data[i] = 255;
        img.data[i + 1] = 238;
        img.data[i + 2] = 204;
        img.data[i + 3] =
          255 * fade * shaft * smooth(1 - side) ** 0.8 + Math.random();
      }
    }
    g.putImageData(img, 0, 0);
  });
}

/**
 * The star at x, y from its pictures: the core, and rays and hairs that shimmer over time.
 * Those of a group (starKinds.js) may also turn, and have more to them than rays.
 */
export function drawStar(g, pics, x, y, size, t, o) {
  const { rays, hairs, core, turn, roll = 0, extra } = pics;
  putAt(g, core, x, y, { sx: size * 1.1, o });
  putAt(g, hairs, x, y, { a: t / 2600, sx: size, o: o * 0.9 });
  putAt(g, hairs, x, y, { a: -t / 3400, sx: size * 0.8, o: o * 0.6 });
  putAt(g, rays, x, y, {
    a: (turn?.(t) ?? 0) + roll,
    sx: size * (1 + 0.05 * Math.sin(t / 61)),
    sy: size * (1 + 0.05 * Math.sin(t / 74 + 1)),
    o,
  });
  extra?.(g, x, y, size, t, o);
}

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  const sky = c.el("div", "", root);
  sky.style.cssText =
    "position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at 50% 0,#123447,#07171a 75%)";
  const S = H * 0.135,
    END = { x: W / 2, y: H * 0.29 },
    L = H * 0.74,
    NY = H * 0.67;
  const rays = paintRays(S, k),
    hairs = paintHairs(S, k),
    core = paintCore(S, k),
    glint = paintGlint(H * 0.03, k * 2),
    glow = paintGlow(H * 0.05, "255,240,208", 1),
    // Each beam is a small picture stretched by the page, which costs nothing to redraw.
    beams = [0, 1].map(() => {
      const { cv, w, h } = paintBeam(L);
      cv.style.cssText = `position:absolute;left:${END.x - w / 2}px;top:${END.y}px;width:${w}px;height:${h}px;transform-origin:50% 0;opacity:0`;
      root.append(cv);
      return cv.style;
    });
  const back = live();
  const num = number(
    c,
    root,
    W / 2,
    NY,
    c.fit(W * 0.52),
    `color:${CREAM};text-shadow:0 .022em 0 #b9a67c,0 .05em .12em #03121acc`,
  );
  num.textContent = "";
  const spans = c.digits.map((d) => {
    const s = c.el("span", "", num, d);
    s.style.cssText = "display:inline-block;opacity:0";
    return s;
  });
  c.final(num);
  const front = live();
  const box = c.rel(num),
    slot = spans.map(
      (s) => box.x - box.w / 2 + s.offsetLeft + s.offsetWidth / 2,
    );

  // Three depths of stars; the nearest are large enough to show their rays.
  const stars = Array.from({ length: 190 }, (_, i) => {
    const near = i < 16 ? 1 : i < 70 ? 0.55 : 0.25;
    return {
      x: rnd(-0.03, 1.03) * W,
      y: rnd(0, 1) ** 1.25 * H,
      near,
      s: H * (i < 16 ? rnd(0.011, 0.02) : i < 70 ? rnd(0.003, 0.0045) : 0.0022),
      ph: rnd(0, TAU),
      sp: rnd(2.2, 6),
      big: i < 16,
    };
  });
  const motes = Array.from({ length: 70 }, () => ({
    u: rnd(-0.85, 0.85),
    q: rnd(0.1, 1),
    sp: rnd(0.03, 0.09),
    ph: rnd(0, TAU),
    s: H * rnd(0.002, 0.0055),
  }));

  const T1 = D * 0.52,
    OUT = D * 0.2,
    P = [
      [-0.08 * W, H * 0.56],
      [W * 0.2, -H * 0.06],
      [W * 0.88, -H * 0.02],
      [END.x, END.y],
    ];
  const at = (t) => {
    const q = clamp(t / T1, 0, 1),
      u = 0.5 * q + 0.5 * easeInOut(q) + 0.1 * Math.sin(Math.PI * q),
      v = 1 - u;
    return [0, 1].map(
      (i) =>
        v ** 3 * P[0][i] +
        3 * v * v * u * P[1][i] +
        3 * v * u * u * P[2][i] +
        u ** 3 * P[3][i],
    );
  };
  const lit = c.digits.map(
    (_, i) => D * (0.655 + (c.len > 1 ? (0.155 * i) / (c.len - 1) : 0)),
  );
  const burst = lit.map(() => false);
  let dust = [],
    owed = 0,
    [px, py] = at(0);

  // For starReveal.js: once go is set, the star and its beam are drawn there.
  const rv = (num.rv = { go: false, t: 0, rays, hairs, core, END, NY, L });

  await play(c, (t, dt, sec) => {
    sky.style.opacity = smooth(span(t, 0, OUT));
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g,
      night = smooth(span(t, 0, OUT));
    g.globalCompositeOperation = f.globalCompositeOperation = "lighter";

    const [x, y] = at(t),
      moved = Math.hypot(x - px, y - py);
    for (const s of stars) {
      const tw = 0.5 + 0.5 * Math.sin((t / 1000) * s.sp + s.ph),
        sx = s.x - (x - W / 2) * 0.022 * s.near;
      g.globalAlpha = night * (0.28 + 0.72 * tw * tw) * (0.45 + 0.55 * s.near);
      const r = s.big ? s.s * (0.75 + 0.5 * tw) : s.s;
      g.drawImage((s.big ? glint : glow).cv, sx - r, s.y - r, r * 2, r * 2);
    }

    // The beam grows out of the star, then breathes: one set of shafts fades into another.
    const open = easeOut(span(t, T1 + D * 0.03, D * 0.68)),
      flick = 0.94 + 0.06 * Math.sin(t / 47) * Math.sin(t / 83);
    if (open > 0) {
      const mix = 0.5 + 0.5 * Math.sin(t / 420);
      beams.forEach((b, i) => {
        b.transform = `rotate(${Math.sin(t / 700 + i * 2) * 0.012}rad) scale(${0.35 + 0.65 * open},${open})`;
        b.opacity = rv.go
          ? 0
          : (i ? mix : 1 - mix) * flick * (0.4 + 0.6 * open) * 1.25;
      });
      for (const m of motes) {
        m.q += m.sp * sec;
        if (m.q > 1) m.q = 0.1;
        m.u += Math.sin(t / 600 + m.ph) * 0.05 * sec;
        const d = m.q * L;
        if (m.q > open) continue;
        f.globalAlpha =
          open *
          (1 - m.q) *
          (1 - m.u * m.u) *
          (0.35 + 0.65 * Math.sin(t / 260 + m.ph) ** 2);
        f.drawImage(
          glow.cv,
          END.x + m.u * OPEN * d - m.s,
          END.y + d - m.s,
          m.s * 2,
          m.s * 2,
        );
      }
    }

    // The tail: light that lingers where the star has just been, and dust that sinks.
    for (let i = 30; i > 0; i--) {
      const q = 1 - i / 31,
        [tx, ty] = at(t - i * 9);
      if (Math.hypot(tx - x, ty - y) < 1) continue;
      const r = S * (0.1 + 0.3 * q);
      g.globalAlpha = 0.2 * q ** 1.4 * night;
      g.drawImage(glow.cv, tx - r, ty - r, r * 2, r * 2);
    }
    owed += Math.min(40, moved / (H * 0.0036));
    while (owed > 1) {
      owed--;
      const b = Math.random(),
        r = S * 0.13 * rnd(-1, 1);
      dust.push({
        x: lerp(px, x, b) + r,
        y: lerp(py, y, b) + rnd(-1, 1) * S * 0.13,
        vx: (x - px) * rnd(0.4, 2.4) + rnd(-1, 1) * H * 0.02,
        vy: (y - py) * rnd(0.4, 2.4) + rnd(0, 1) * H * 0.05,
        age: 0,
        life: rnd(0.3, 1.25),
        s: H * rnd(0.0022, 0.0062) * (Math.random() < 0.1 ? 2.6 : 1),
        ph: rnd(0, TAU),
      });
    }
    [px, py] = [x, y];
    dust = dust.filter((p) => (p.age += sec) < p.life);
    for (const p of dust) {
      const e = Math.exp(-2.2 * sec);
      p.vx *= e;
      p.vy = p.vy * e + H * 0.055 * sec;
      p.x += p.vx * sec;
      p.y += p.vy * sec;
      const q = 1 - p.age / p.life,
        s = p.s * (0.5 + 0.5 * q);
      g.globalAlpha = q * (0.45 + 0.55 * Math.sin(p.age * 26 + p.ph) ** 2);
      const big = p.s > H * 0.0065;
      g.drawImage((big ? glint : glow).cv, p.x - s, p.y - s, s * 2, s * 2);
    }

    // The star itself swells as it comes to rest.
    const rest = span(t, T1 - D * 0.04, T1 + D * 0.16),
      swell = 1 + 0.42 * Math.sin(Math.PI * rest) ** 2 * (1 - rest * 0.4),
      size = lerp(0.62, 1, smooth(span(t, 0, T1))) * swell * flick;
    f.globalAlpha = 1;
    if (!rv.go) drawStar(f, rv, x, y, size, t, night);
    rv.t = t;

    // A spark runs down the beam to each digit and lights it.
    lit.forEach((at, i) => {
      const run = span(t, at - D * 0.085, at);
      if (run > 0 && run < 1) {
        for (let j = 0; j < 22; j++) {
          const q = clamp(run - j * 0.013, 0, 1) ** 1.7,
            r = H * 0.021 * (1 - j / 23);
          f.globalAlpha = j ? 0.34 * (1 - j / 22) : 1;
          f.drawImage(
            glow.cv,
            lerp(END.x, slot[i], q) - r,
            lerp(END.y, NY, q) - r,
            r * 2,
            r * 2,
          );
        }
      }
      if (t >= at && !burst[i]) {
        burst[i] = true;
        for (let j = 0; j < 14; j++) {
          const a = rnd(0, TAU),
            v = H * rnd(0.08, 0.42);
          dust.push({
            x: slot[i] + Math.cos(a) * H * 0.05,
            y: NY + Math.sin(a) * H * 0.07,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            age: 0,
            life: rnd(0.35, 0.9),
            s: H * rnd(0.003, 0.012),
            ph: rnd(0, TAU),
          });
        }
      }
      const q = span(t, at - D * 0.012, at + D * 0.065),
        flash = t < at ? 0 : 1 - span(t, at, at + D * 0.16);
      if (flash > 0) {
        const r = H * (0.13 + 0.07 * easeOut(1 - flash));
        f.globalAlpha = 0.62 * flash * flash;
        f.drawImage(glow.cv, slot[i] - r, NY - r, r * 2, r * 2);
      }
      const s = spans[i].style;
      s.opacity = q;
      s.filter = q < 1 ? `blur(${(1 - q) * H * 0.012}px)` : "none";
      s.transform = q < 1 ? `scale(${1.22 - 0.22 * easeBack(q)})` : "none";
    });
  });
}
