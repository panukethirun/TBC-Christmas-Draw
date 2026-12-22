// The ring of sparks after its scene (spellring, single and group). It never goes out
// between the draw and the colour: it comes along with the number to the result card and
// burns round it. For the colour step it closes on the number to a point of light, opens
// again onto the band colour, and stretches to become the edge of the card.
import { sparkStreaks } from "./sparkPortal.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = (t) => 1 - (1 - t) ** 3;
const smooth = (t) => t * t * (3 - 2 * t);

const TRAVEL = 750; // from the scene's ring to its size at rest round the number
const CLOSE = 330; // closing to a point
const OPEN = 680; // opening, and stretching to the card's edge
const BURN = 520; // the card's edge burning out
const HAND = 260; // how long after the edge is reached the card may take over
const N = 128; // points along the outline
const GLOW = 14; // steps in the glow round the ring
const SPARK = 0.05; // the ring's size as a point of light

const rings = new WeakMap();

/** N points round a w x h box with corners of radius r, centred on (0, 0), evenly
    spaced and clockwise from the middle of its right side. */
function boxOutline(w, h, r) {
  const sx = w / 2 - r,
    sy = h / 2 - r,
    q = (Math.PI * r) / 2;
  // Right side down, corner, bottom, corner, left side, corner, top, corner, right side.
  const legs = [
    [sy, (d) => [w / 2, d]],
    [q, (d) => [sx + r * Math.cos(d / r), sy + r * Math.sin(d / r)]],
    [2 * sx, (d) => [sx - d, h / 2]],
    [q, (d) => [-sx - r * Math.sin(d / r), sy + r * Math.cos(d / r)]],
    [2 * sy, (d) => [-w / 2, sy - d]],
    [q, (d) => [-sx - r * Math.cos(d / r), -sy - r * Math.sin(d / r)]],
    [2 * sx, (d) => [-sx + d, -h / 2]],
    [q, (d) => [sx + r * Math.sin(d / r), -sy - r * Math.cos(d / r)]],
    [sy, (d) => [w / 2, -sy + d]],
  ];
  const total = legs.reduce((s, [len]) => s + len, 0);
  return Array.from({ length: N }, (_, i) => {
    let d = (i / N) * total,
      k = 0;
    while (k < legs.length - 1 && d > legs[k][0]) d -= legs[k++][0];
    return legs[k][1](d);
  });
}

function makeRing(
  card,
  number,
  { from = 0, maxRy = Infinity, density = 1, travel = TRAVEL } = {},
) {
  dropRing(card);
  const cs = getComputedStyle(number),
    em = parseFloat(cs.fontSize),
    w = card.offsetWidth,
    h = card.offsetHeight,
    cx = w / 2,
    cy = number.offsetTop + number.offsetHeight / 2;
  // At rest the ring clears the digits' corners; where the stage or the line above is
  // too close for a full circle it lies a little flatter.
  const text = number.offsetWidth - 0.72 * em,
    rx = Math.hypot(text / 2, 0.36 * em) + 0.16 * em,
    ry = Math.min(rx, Math.max(maxRy, 0.62 * em));
  const box = boxOutline(
    w,
    h,
    Math.min(parseFloat(cs.borderRadius) || 0, h / 2),
  ).map(([x, y]) => [x, y + h / 2 - cy]);
  const half = Math.max(from, rx, w / 2) * 1.32,
    dpr = Math.min(devicePixelRatio || 1, 2);
  const dark = document.createElement("i");
  dark.className = "ring-dark";
  dark.style.cssText = `left:${cx}px;top:${cy}px;width:${2 * rx}px;height:${2 * rx}px`;
  const cv = document.createElement("canvas");
  cv.className = "ring-sparks";
  cv.width = cv.height = Math.round(2 * half * dpr);
  cv.style.cssText = `left:${cx - half}px;top:${cy - half}px;width:${2 * half}px;height:${2 * half}px`;
  card.append(dark, cv);
  const g = cv.getContext("2d"),
    sparks = sparkStreaks(),
    born = performance.now();
  let acc = 0,
    last = born,
    open = null; // the colour step, once it has begun

  // The outline at one moment: an ellipse (ax, ay) turned k (0–1) of the way to the card.
  const outline = (ax, ay, k) =>
    box.map(([bx, by], i) => {
      const a = (i / N) * Math.PI * 2;
      return [lerp(Math.cos(a) * ax, bx, k), lerp(Math.sin(a) * ay, by, k)];
    });
  const throwSpark = (pts, R, I, pace, tint) => {
    const f = Math.random() * N,
      i = f | 0,
      [x0, y0] = pts[i],
      [x1, y1] = pts[(i + 1) % N],
      len = Math.hypot(x1 - x0, y1 - y0) || 1,
      tx = (x1 - x0) / len,
      ty = (y1 - y0) / len;
    sparks.emit({
      x: lerp(x0, x1, f - i),
      y: lerp(y0, y1, f - i),
      tx,
      ty,
      ox: ty,
      oy: -tx,
      R,
      I,
      pace,
      tint,
    });
  };

  // Where the ring is at time now: its outline, heat and how hard it throws sparks.
  const at = (now) => {
    if (!open) {
      const k = from ? smooth(clamp((now - born) / travel, 0, 1)) : 1;
      return {
        ax: lerp(from, rx, k),
        ay: lerp(from, ry, k),
        k: 0,
        I: 1,
        rate: 1,
        pace: 1,
        dark: 1,
      };
    }
    const t = now - open.at;
    if (t < open.close) {
      const p = t / open.close,
        s = lerp(1, SPARK, p * p * p);
      return {
        ax: open.ax * s,
        ay: open.ay * s,
        k: 0,
        I: 1,
        rate: 1.1,
        pace: 1 + p,
        dark: 1,
      };
    }
    const p = clamp((t - open.close) / OPEN, 0, 1),
      s = lerp(SPARK, 1, easeOut(p)),
      k = smooth(clamp((p - 0.3) / 0.7, 0, 1)),
      burnt = clamp((t - open.close - OPEN) / BURN, 0, 1);
    return {
      ax: rx * s,
      ay: ry * s,
      k,
      I: (1 - burnt) ** 1.6,
      rate: 1.35 * (1 - burnt) ** 2,
      pace: 1.25,
      dark: 1 - Math.min(1, k * 1.6),
      opened: true,
      done: p === 1,
      burnt: burnt === 1,
    };
  };

  const frame = (now, draw = true) => {
    const dt = Math.min(50, now - last);
    last = now;
    const o = at(now),
      pts = outline(o.ax, o.ay, o.k),
      R = Math.max(lerp(Math.max(o.ax, o.ay), em, o.k), em * 0.35);
    if (o.I > 0) {
      acc +=
        dt *
        2.2 *
        density *
        o.rate *
        clamp(Math.max(o.ax, o.ay) / rx, 0.3, 1.2);
      for (; acc > 1; acc--)
        throwSpark(
          pts,
          R,
          o.I,
          o.pace,
          o.opened && Math.random() < 0.45 ? open.tint : null,
        );
    }
    if (!draw) return sparks.step(null, dt);
    if (open) {
      if (o.opened && !open.locked)
        open.layer.style.clipPath = `polygon(${pts
          .map(([x, y]) => `${(x + cx).toFixed(1)}px ${(y + cy).toFixed(1)}px`)
          .join(",")})`;
      if (o.opened && !open.lit) {
        // The point of light bursts as the ring opens again.
        open.lit = true;
        for (let i = 0; i < 46 * density; i++)
          throwSpark(pts, em * 1.5, 1, 1.5, i % 2 ? open.tint : null);
        card.animate(
          [
            { transform: "scale(.94)" },
            { transform: "scale(1.05)", offset: 0.55 },
            { transform: "none" },
          ],
          { duration: OPEN, easing: "ease-out" },
        );
      }
      if (o.done && !open.locked) {
        // The ring has become the card's edge: a last shower of sparks from all round it.
        open.locked = true;
        open.layer.style.clipPath = "none";
        for (let i = 0; i < 90 * density; i++)
          throwSpark(pts, em * 1.15, 1, 1.1, i % 2 ? open.tint : null);
      }
    }
    dark.style.opacity = o.dark;
    dark.style.transform = `translate(-50%,-50%) scale(${o.ax / rx},${o.ay / rx})`;
    g.setTransform(dpr, 0, 0, dpr, half * dpr, half * dpr);
    g.clearRect(-half, -half, 2 * half, 2 * half);
    g.globalCompositeOperation = "lighter";
    if (o.I > 0) {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.lineJoin = "round";
      // The glow either side of the ring, in steps too fine to see, then its warm body
      // and its white-hot core.
      const stroke = (width, color, a) => {
        g.lineWidth = R * width;
        g.strokeStyle = `rgba(${color},${a * o.I})`;
        g.stroke();
      };
      for (let i = 0; i < GLOW; i++)
        stroke(0.58 * (1 - i / GLOW) ** 1.3 + 0.05, "255,140,45", 0.027);
      stroke(0.05, "255,170,70", 0.35);
      stroke(0.016, "255,240,200", 0.75);
      if (open && flash(now) > 0) {
        // The flash where the ring closed.
        const f = flash(now),
          r = em * (0.5 + 0.9 * (1 - f)),
          gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
        gr.addColorStop(0, `rgba(255,250,228,${0.95 * f})`);
        gr.addColorStop(0.3, `rgba(255,206,120,${0.55 * f})`);
        gr.addColorStop(1, "rgba(255,120,30,0)");
        g.fillStyle = gr;
        g.fillRect(-r, -r, 2 * r, 2 * r);
      }
    }
    sparks.step(g, dt);
    return o.burnt && !sparks.size;
  };
  // How bright the flash is: 1 as the ring closes, 0 before it and once it has died.
  const flash = (now) => {
    const t = now - open.at - open.close + 60;
    return t < 0 ? 0 : clamp(1 - t / 320, 0, 1);
  };

  // It takes over from a ring already burning, so it starts with its sparks in the air.
  if (from)
    for (let i = 24; i > 0; i--)
      ((last = born - i * 16 - 16), frame(born - i * 16, false));
  last = born;
  frame(born);
  const ring = {
    /** Closes, then opens onto the colour layer; resolves once the card is formed. */
    open(layer, tint) {
      const now = performance.now(),
        o = at(now);
      layer.style.clipPath = "circle(0)";
      open = {
        at: now,
        close: from ? CLOSE : 0,
        ax: o.ax,
        ay: o.ay,
        layer,
        tint,
      };
      return new Promise((r) => setTimeout(r, open.close + OPEN + HAND));
    },
    drop() {
      dark.remove();
      cv.remove();
    },
  };
  const loop = (now) => {
    // Taken off the stage with its card, or burnt out: nothing more to draw.
    if (!cv.isConnected) return;
    if (frame(Math.max(now, last))) return dropRing(card);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  rings.set(card, ring);
  return ring;
}

/**
 * Lights the ring round a result card's number as its scene hands over. from: the radius
 * the scene's ring has at the card's scale, so the two are one ring; maxRy: the room above
 * and below the number; density: how many sparks (1 for a single card); travel: ms until
 * it is at its size round the number.
 */
export function carryRing(card, number, options) {
  makeRing(card, number, options);
}

/** Puts out a card's ring at once. */
export function dropRing(card) {
  rings.get(card)?.drop();
  rings.delete(card);
}

/** The colour step: the ring closes and opens onto layer (the card in its band colour).
    Without a ring from the scene, one opens from a point of light. */
export function openRingColor(card, number, layer, band) {
  const n = parseInt(band.slice(1), 16),
    light = (v) => Math.round(v + (255 - v) * 0.4),
    tint = `${light(n >> 16)},${light((n >> 8) & 255)},${light(n & 255)}`;
  return (rings.get(card) ?? makeRing(card, number)).open(layer, tint);
}
