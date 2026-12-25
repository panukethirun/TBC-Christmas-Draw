// The splendour round the palace of ice (lumiGrand.js, lumiGrandReveal.js). While it is built:
// crystals burst out of the ice in a wave from where the light struck, curtains of light rise from
// a great flake on the ground, and splinters fly in from all sides and lock into the towers. Once
// it stands: light runs up its walls, beams go up from every spire, and behind it a flake as large
// as the palace turns in a wheel of rays while crystals circle the great tower.
// Everything is in the palace's own picture: 0, 0 is the middle of its foot, y downwards.
import { easeInOut, easeOut, rnd, TAU } from "../paintKit.js";
import { easeBack, lerp, lin, pic, poly, putAt, rad, smooth, span } from "./kit.js";
import { PALACE } from "./lumiPalace.js";

/** The picture p over again in one colour "r,g,b", with its light and shade: ice lit by that colour. */
export function dyed(p, c) {
  const cv = document.createElement("canvas");
  cv.width = p.cv.width;
  cv.height = p.cv.height;
  const g = cv.getContext("2d"),
    all = (mode, o, fill) => {
      g.globalCompositeOperation = mode;
      g.globalAlpha = o;
      if (fill) ((g.fillStyle = fill), g.fillRect(0, 0, cv.width, cv.height));
      else g.drawImage(p.cv, 0, 0);
    };
  all("source-over", 1);
  all("color", 1, `rgb(${c})`);
  all("multiply", 0.4, `rgb(${c})`);
  // The fills went over its edge as well.
  all("destination-in", 1);
  return { cv, w: p.w, h: p.h, ox: p.ox, oy: p.oy };
}

const lit = (g, f) => {
  g.save();
  g.globalCompositeOperation = "lighter";
  f();
  g.restore();
};

/** Rays of light from the middle, r long, soft at their ends; no two alike. */
const wheelOfRays = (r, k) =>
  pic(r * 2, r * 2, r, r, k, (g) => {
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU + rnd(-0.07, 0.07),
        w = rnd(0.018, 0.06),
        l = r * rnd(0.6, 1),
        c = ["190,235,255", "150,200,255", "190,175,255"][i % 3];
      for (const [z, o] of [[1, 0.13], [0.45, 0.2]]) {
        g.fillStyle = rad(g, 0, 0, 0, 0, 0, l, [
          [0, `rgba(${c},${o * 1.6})`],
          [0.35, `rgba(${c},${o})`],
          [1, `rgba(${c},0)`],
        ]);
        poly(g, [
          [0, 0],
          [Math.cos(a - w * z) * l, Math.sin(a - w * z) * l],
          [Math.cos(a + w * z) * l, Math.sin(a + w * z) * l],
        ]);
        g.fill();
      }
    }
  });
/** One beam standing on 0, 0, w wide and h high, gone at its upper end. */
const beamOf = (w, h, k) =>
  pic(w, h, w / 2, h, k, (g) => {
    for (const [q, o] of [[1, 0.26], [0.45, 0.34], [0.12, 0.6]]) {
      g.fillStyle = lin(g, (-w / 2) * q, 0, (w / 2) * q, 0, [
        [0, "rgba(140,200,255,0)"],
        [0.5, `rgba(222,246,255,${o})`],
        [1, "rgba(140,200,255,0)"],
      ]);
      g.fillRect((-w / 2) * q, -h, w * q, h);
    }
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = lin(g, 0, 0, 0, -h, [
      [0, "rgba(0,0,0,0)"],
      [0.05, "rgba(0,0,0,1)"],
      [0.35, "rgba(0,0,0,.6)"],
      [1, "rgba(0,0,0,0)"],
    ]);
    g.fillRect(-w / 2, -h, w, h);
  });
/** A cut crystal, l high, with its blue light round it unless it is to be dyed. */
const gemOf = (l, k, glow = true) =>
  pic(l * 1.5, l * 1.9, l * 0.75, l * 0.95, k, (g) => {
    if (glow) {
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, l * 0.75, [
        [0, "rgba(130,205,255,.5)"],
        [1, "rgba(130,205,255,0)"],
      ]);
      g.fillRect(-l, -l, l * 2, l * 2);
    }
    const w = l * 0.17,
      [t, b, u] = [-l * 0.5, l * 0.5, -l * 0.14];
    for (const [c, p] of [
      ["#d9f5ff", [[0, t], [-w, u], [-w * 0.25, u + l * 0.05]]],
      ["#ffffff", [[0, t], [-w * 0.25, u + l * 0.05], [w * 0.5, u + l * 0.03]]],
      ["#8fcdfb", [[0, t], [w * 0.5, u + l * 0.03], [w, u]]],
      ["#9ad9ff", [[0, b], [-w, u], [-w * 0.25, u + l * 0.05]]],
      ["#e8f9ff", [[0, b], [-w * 0.25, u + l * 0.05], [w * 0.5, u + l * 0.03]]],
      ["#6f9ff0", [[0, b], [w * 0.5, u + l * 0.03], [w, u]]],
    ]) {
      g.fillStyle = c;
      poly(g, p);
      g.fill();
    }
  });
const puffOf = (r, k) =>
  pic(r * 2, r * 2, r, r, k, (g) => {
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, r, [
      [0, "rgba(232,246,255,.55)"],
      [0.5, "rgba(206,232,255,.22)"],
      [1, "rgba(190,222,255,0)"],
    ]);
    g.fillRect(-r, -r, r * 2, r * 2);
  });

/**
 * wheel: the flake drawn in light, H * 0.46 to its rim (sigil in lumiPalace.js); shine: a soft
 * glow, H * 0.12. parts: what has to be painted first, one call each.
 */
export function iceGlory(W, H, Z, k, palace) {
  const TOP = palace.top,
    HALF = (PALACE.wide / 2) * Z,
    tops = palace.tops(),
    had = {},
    paint = {
      // Soft things need few pixels.
      rays: () => wheelOfRays(TOP * 1.35, k * 0.4),
      beam: () => beamOf(H * 0.09, H * 1.1, k * 0.5),
      gem: () => gemOf(H * 0.085, k),
      puff: () => puffOf(H * 0.16, k * 0.4),
    },
    get = (n) => (had[n] ??= paint[n]());
  // The crystals in the colours of the group, for the celebration.
  let tints = null;
  const splinters = Array.from({ length: 84 }, (_, i) => {
    const p = tops[i % tops.length],
      side = i % 7 ? Math.sign(p.x) || (i % 2 ? 1 : -1) : i % 2 ? 1 : -1,
      a = rnd(-1.25, 0.1);
    return {
      // Each comes in while the tower it belongs to is growing.
      at: p.at + p.dur * rnd(0.35, 1.05),
      x: p.x + rnd(-0.5, 0.5) * p.half,
      y: p.y * rnd(0.25, 0.95),
      fx: side * Math.cos(a) * W * rnd(0.75, 1),
      fy: -H * 0.35 + Math.sin(a) * H * 0.95,
      s: rnd(0.35, 1) * (i % 9 ? 1 : 1.6),
      v: rnd(-5, 5),
    };
  });
  const wave = Array.from({ length: 26 }, (_, i) => {
    const n = i >> 1,
      m = i % 2 ? 1 : -1;
    return {
      x: m * (0.05 + n * 0.062 + rnd(-0.012, 0.012)) * W * 1.15,
      y: (n % 3) * H * 0.012 - H * 0.016,
      s: rnd(0.3, 0.46) * (1 + 0.35 * Math.sin((n / 12) * Math.PI)),
      n: (i * 7) % 4,
      m: i % 3 ? 1 : -1,
      at: 30 + n * 46 + rnd(0, 30),
    };
  }).sort((a, b) => a.y - b.y);
  const curtains = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 30) * TAU + rnd(-0.06, 0.06);
    return { x: Math.cos(a), y: Math.sin(a), at: rnd(0, 0.5), h: rnd(0.35, 0.8), w: rnd(0.4, 0.9) };
  });
  const puffs = Array.from({ length: 34 }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * rnd(0.1, 0.75) * W,
    y: rnd(-0.05, 0.03) * H,
    s: rnd(0.8, 1.9),
    up: rnd(0.03, 0.14) * H,
    d: rnd(0, 170),
  }));
  const gems = Array.from({ length: 14 }, (_, i) => {
    const outer = i % 2;
    return {
      a: (i / 14) * TAU,
      r: outer ? 0.9 : 0.62,
      y: outer ? -0.56 : -0.8,
      v: outer ? 1 : -1.35,
      s: rnd(0.65, 1.1),
      ph: rnd(0, TAU),
    };
  });
  const sparks = Array.from({ length: 70 }, (_, i) => {
    const p = tops[(i * 5) % tops.length];
    return { x: p.x + rnd(-0.6, 0.6) * p.half, y: p.y * rnd(0.12, 1), at: rnd(0, 1500), s: i % 6 ? rnd(0.3, 0.65) : 1.2 };
  });

  const ringOfGems = (g, t, o, near, colour) => {
    for (const [i, c] of gems.entries()) {
      const a = c.a + (t / 2600) * c.v,
        d = Math.sin(a);
      if (d > 0 !== near) continue;
      const q = easeBack(span(o * 1.6 - i * 0.04, 0, 1));
      if (!(q > 0)) continue;
      const put = (p, o2) =>
        putAt(g, p, Math.cos(a) * c.r * HALF * lerp(0.3, 1, q), TOP * c.y + d * TOP * 0.075 + Math.sin(t / 420 + c.ph) * TOP * 0.012, {
          a: 0.12 * Math.sin(t / 600 + c.ph),
          sx: c.s * q * (1 + 0.24 * d),
          o: Math.min(1, o * 2) * (near ? 1 : 0.75) * o2,
        });
      // Two in three take the colour.
      const tint = colour && i % 3 ? tints[i % tints.length] : null;
      if (!tint || colour < 1) put(get("gem"), 1);
      if (tint) put(tint, colour);
    }
  };
  return {
    parts: Object.keys(paint).map((n) => () => get(n)),
    /** The colours "r,g,b" of the group; behind() and before() show them as far as `colour` says. */
    tint(colours) {
      const plain = gemOf(H * 0.085, k, false);
      tints = colours.map((c) => dyed(plain, c));
    },
    /** What bursts out of the ice, ms after the light has struck; q: how far the palace is built. */
    rise(g, ms, q, clusters, wheel) {
      const open = easeOut(span(ms, 0, 620));
      if (!open) return;
      // The great flake lying on the ice.
      lit(g, () => {
        g.save();
        g.scale(1, 0.2);
        putAt(g, wheel, 0, 0, { a: ms / 1700, sx: ((HALF * 1.12) / (H * 0.46)) * open, o: 0.9 - 0.45 * smooth(q) });
        g.restore();
        // Light rising from its rim, the far side of it.
        for (const c of curtains) {
          const u = span(q, c.at, c.at + 0.5);
          if (u <= 0 || u >= 1 || c.y > 0.15) continue;
          putAt(g, get("beam"), c.x * HALF * 1.05 * open, c.y * HALF * 0.2, {
            sx: c.w,
            sy: c.h * easeOut(u),
            o: Math.sin(Math.PI * u) * 0.85,
          });
        }
      });
      for (const c of wave) {
        const u = span(ms, c.at, c.at + 380);
        if (!u) continue;
        const size = { sx: c.s * c.m * lerp(0.5, 1, u), sy: c.s * easeBack(u) };
        putAt(g, clusters[c.n], c.x, c.y, size);
        if (u < 1) lit(g, () => putAt(g, clusters[c.n], c.x, c.y, { ...size, o: 1 - u }));
      }
    },
    /** The splinters flying in, and the snow thrown up, before the palace. */
    gather(g, ms, q, shard, shine) {
      for (const p of puffs) {
        const u = span(ms, p.d, p.d + 1150);
        if (!u || u >= 1) continue;
        putAt(g, get("puff"), p.x * easeOut(u) * 1.25, p.y - p.up * easeOut(u), {
          sx: p.s * (0.5 + 1.3 * easeOut(u)),
          sy: p.s * (0.35 + 0.6 * easeOut(u)),
          o: Math.min(1, u * 8) * (1 - u) ** 1.4,
        });
      }
      if (q <= 0) return;
      for (const p of splinters) {
        const u = span(q, p.at - 0.24, p.at);
        if (u > 0 && u < 1) {
          const e = u ** 1.9,
            x = lerp(p.fx, p.x, e),
            y = lerp(p.fy, p.y, e) - Math.sin(Math.PI * e) * H * 0.09;
          const a = Math.atan2(p.y - p.fy, p.x - p.fx) + Math.PI / 2,
            o = Math.min(1, u * 5);
          lit(g, () => putAt(g, get("beam"), x, y, { a: a + Math.PI, sx: 0.3 * p.s, sy: 0.3 * u, o: o * 0.8 }));
          putAt(g, shard, x, y, { a: a + p.v * (1 - e) * 0.12, sx: p.s * 1.7, o });
        }
        const hit = span(q, p.at, p.at + 0.1);
        if (hit > 0 && hit < 1)
          lit(g, () => putAt(g, shine, p.x, p.y, { sx: 0.9 * p.s * (0.5 + hit), o: 1 - hit }));
      }
    },
    /** Behind the palace. on: 0 to 1 as the flake on top lights up; ms since then. */
    behind(g, t, on, ms, wheel, o = 1, colour = 0) {
      if (on <= 0) return;
      const grow = easeOut(span(ms, 0, 900)),
        breath = 1 + 0.03 * Math.sin(t / 700);
      lit(g, () => {
        putAt(g, get("rays"), 0, -TOP * 0.8, { a: t / 9000, sx: (0.35 + 0.65 * grow) * breath, o: 0.7 * on * o });
        putAt(g, get("rays"), 0, -TOP * 0.8, { a: 1 - t / 7000, sx: (0.3 + 0.62 * grow) / breath, o: 0.45 * on * o });
        putAt(g, wheel, 0, -TOP * 0.66, {
          a: -t / 5200,
          sx: ((TOP * 0.74) / (H * 0.46)) * easeBack(span(ms, 60, 760)),
          // Quieter than the palace before it, but for the moment it opens.
          o: (0.22 + 0.45 * (1 - span(ms, 200, 1000))) * on * o,
        });
        for (const p of tops) {
          // From the middle outwards, one spire after another.
          const from = 90 + (Math.abs(p.x) / HALF) * 520,
            u = span(ms, from, from + 260);
          if (!u) continue;
          putAt(g, get("beam"), p.x, p.y * 0.97, {
            a: (p.x / HALF) * 0.5 + 0.025 * Math.sin(t / 900 + p.x),
            sx: 0.5 + 0.5 * (p.half / (130 * Z)),
            sy: easeOut(u) * 0.95,
            o: (0.62 + 0.38 * (1 - span(ms, from, from + 700)) + 0.08 * Math.sin(t / 240 + p.x)) * o,
          });
        }
      });
      ringOfGems(g, t, on * o, false, colour);
    },
    /** Before it: the crystals on our side, and the glitter of its walls. */
    before(g, t, on, ms, shine, o = 1, colour = 0) {
      if (on <= 0) return;
      for (const p of tops) {
        const from = 90 + (Math.abs(p.x) / HALF) * 520,
          u = span(ms, from, from + 520);
        if (u > 0 && u < 1) lit(g, () => putAt(g, shine, p.x, p.y * 0.97, { sx: 0.6 + 1.1 * easeOut(u), o: 1 - u }));
      }
      ringOfGems(g, t, on * o, true, colour);
      g.save();
      g.fillStyle = "#fff";
      for (const p of sparks) {
        const u = ((t + p.at) % 1500) / 1500,
          r = Math.sin(Math.PI * Math.min(1, u * 2.6)) * p.s * H * 0.017 * on;
        if (r <= 0.3) continue;
        const e = r * 0.1;
        g.globalAlpha = 0.95 * o;
        poly(g, [[p.x, p.y - r], [p.x + e, p.y - e], [p.x + r, p.y], [p.x + e, p.y + e], [p.x, p.y + r], [p.x - e, p.y + e], [p.x - r, p.y], [p.x - e, p.y - e]]);
        g.fill();
      }
      g.restore();
    },
    /** The palace itself in full light, so that it stands out from all that is behind it. */
    shine(g, whole, o) {
      if (o > 0) lit(g, () => putAt(g, whole, 0, 0, { o: o * 0.26 }));
    },
    /** Light running up its walls; whole: the palace in one picture, foot at its origin. */
    shimmer(g, whole, u) {
      if (u <= 0 || u >= 1) return;
      const K = whole.cv.width / whole.w,
        mid = lerp(-0.12, 1.12, easeInOut(u)) * whole.oy,
        n = 34,
        h = whole.oy * 0.0125;
      lit(g, () => {
        for (let i = 0; i < n; i++) {
          const y = mid + (i - n / 2) * h; // up from the foot
          if (y < 0 || y + h > whole.oy) continue;
          g.globalAlpha = Math.sin(((i + 0.5) / n) * Math.PI) ** 2 * 0.6;
          g.drawImage(whole.cv, 0, (whole.oy - y - h) * K, whole.cv.width, h * K, -whole.ox, -y - h, whole.w, h);
        }
      });
    },
  };
}
