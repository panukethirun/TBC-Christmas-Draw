// Shared by the painted single scenes in this folder, on top of paintKit.js: gradients,
// pictures with an origin, the materials the props are made of, and the frame loop.
import { clamp, rnd, sheet, stage, TAU } from "../paintKit.js";

/** 0 to 1 as t goes from a to b. */
export const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const lerp = (a, b, q) => a + (b - a) * q;
export const smooth = (q) => q * q * (3 - 2 * q);
/** Goes a little past the end and comes back. */
export const easeBack = (q) => 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2;
/** Drops, then bounces twice. */
export const bounce = (q) =>
  q < 0.55
    ? (q / 0.55) ** 2
    : q < 0.83
      ? 1 - 0.13 * (1 - ((q - 0.69) / 0.14) ** 2)
      : 1 - 0.03 * (1 - ((q - 0.915) / 0.085) ** 2);

export const lin = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
export const rad = (g, x0, y0, r0, x1, y1, r1, stops) => {
  const q = g.createRadialGradient(x0, y0, r0, x1, y1, r1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
export const poly = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
export const box = (g, x, y, w, h, r = 0) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
export const disc = (g, x, y, r, ry = r, a = 0) => {
  g.beginPath();
  g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), a, 0, TAU);
};

/** A picture painted once, w x h with its origin at ox, oy; draw it with put(). */
export function pic(w, h, ox, oy, k, paint) {
  const s = sheet(w, h, k);
  s.ox = ox;
  s.oy = oy;
  s.g.translate(ox, oy);
  paint(s.g);
  return s;
}
/** Draws a picture turned, scaled and faded about its origin. */
export function putAt(g, s, x, y, { a = 0, sx = 1, sy = sx, o = 1 } = {}) {
  if (o <= 0) return;
  g.save();
  g.globalAlpha *= Math.min(1, o);
  g.translate(x, y);
  if (a) g.rotate(a);
  g.scale(sx, sy);
  g.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
  g.restore();
}
/** A soft shadow on the stage under something standing on it. */
export const groundShadow = (rx, ry, k, a = 0.5) =>
  pic(rx * 2, ry * 2, rx, ry, k, (g) => {
    g.scale(1, ry / rx);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, rx, [
      [0, `rgba(3,18,14,${a})`],
      [0.55, `rgba(3,18,14,${a * 0.55})`],
      [1, "rgba(3,18,14,0)"],
    ]);
    g.fillRect(-rx, -rx, rx * 2, rx * 2);
  });

export const BRASS = [
  [0, "#5d4419"],
  [0.18, "#b8975a"],
  [0.36, "#f3e6bd"],
  [0.55, "#b08c49"],
  [0.8, "#7a5a26"],
  [1, "#c9ab6b"],
];
export const WOOD = ["#2e1b10", "#5c3a22", "#8a5f3a", "#b98a5a"];
export const INK = "#123f31";
export const CREAM = "#fff4dc";

/** Fine grain over what is already painted inside x, y, w, h. */
export function grain(
  g,
  x,
  y,
  w,
  h,
  n,
  dark = "#3a2a1433",
  light = "#ffffff30",
) {
  g.save();
  g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? dark : light;
    g.fillRect(rnd(x, x + w), rnd(y, y + h), rnd(0.5, 1.6), rnd(0.5, 1.2));
  }
  g.restore();
}
/** Wood with its grain running along the longer side; fills the current path. */
export function wood(g, x, y, w, h, tone = WOOD) {
  g.save();
  g.clip();
  const along = w >= h;
  g.fillStyle = along
    ? lin(g, 0, y, 0, y + h, [
        [0, tone[3]],
        [0.12, tone[2]],
        [0.7, tone[1]],
        [1, tone[0]],
      ])
    : lin(g, x, 0, x + w, 0, [
        [0, tone[2]],
        [0.25, tone[3]],
        [0.7, tone[1]],
        [1, tone[0]],
      ]);
  g.fillRect(x, y, w, h);
  const [L, T] = along ? [w, h] : [h, w];
  for (let i = 0; i < 16; i++) {
    const o = rnd(0, T),
      b = rnd(-T, T) * 0.12;
    g.strokeStyle = i % 3 ? `${tone[0]}55` : `${tone[3]}44`;
    g.lineWidth = rnd(0.4, Math.max(0.8, T * 0.03));
    g.beginPath();
    if (along) {
      g.moveTo(x, y + o);
      g.bezierCurveTo(
        x + L * 0.3,
        y + o + b,
        x + L * 0.7,
        y + o - b,
        x + L,
        y + o,
      );
    } else {
      g.moveTo(x + o, y);
      g.bezierCurveTo(
        x + o + b,
        y + L * 0.3,
        x + o - b,
        y + L * 0.7,
        x + o,
        y + L,
      );
    }
    g.stroke();
  }
  g.restore();
}

/**
 * Runs a scene for its draw time. step(t, dt, sec) goes on for `tail` ms more, while the
 * scene gives way to the number, so nothing in it freezes; c.loop would stop at the draw
 * time. A scene taken off the stage stops at once. Resolves at the draw time.
 */
export async function play(c, step, tail = 900) {
  const t0 = performance.now();
  let last = t0;
  const frame = (now) => {
    const t = Math.max(0, now - t0),
      dt = clamp(now - last, 0, 50);
    if (t > c.D + tail || !c.root.isConnected) return;
    last = now;
    step(t, dt, dt / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  await c.wait(c.D);
}
/**
 * The layer of a scene, over the whole stage: { k, still, live } as in paintKit's stage(),
 * and root to put the number in.
 */
export function layer(c) {
  const root = c.el("div");
  root.style.cssText = "position:absolute;inset:0;overflow:hidden";
  return { root, ...stage(root, c.W, c.H) };
}
/** The scene's number: a bare number centred at x, y. Name it with c.final(). */
export function number(c, root, x, y, size, css = "") {
  const e = c.card(root, size);
  e.style.cssText += `;position:absolute;left:${x}px;top:${y}px;translate:-50% -50%;${css}`;
  return e;
}
