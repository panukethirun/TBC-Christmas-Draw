// Glossy printed balloons and what flies out of one when it bursts, for the dart scene
// (dartSky.js and scenes/dartsReveal.js).

import { flying, pick, rgba, rnd, sheet, snowflake, TAU } from "./paintKit.js";

// Light, body and shade of each rubber. No orange, yellow or gold: those are wristbands.
export const PAINTS = [
  ["#ff8a94", "#e3223f", "#74081e"],
  ["#7df0ae", "#12a65c", "#044a2b"],
  ["#93c5ff", "#2b6ff2", "#0e2c84"],
  ["#d3adff", "#8d48ea", "#3c1382"],
  ["#ffc2e4", "#f460b4", "#941d5b"],
  ["#a2f5f6", "#16b2ca", "#06546b"],
  ["#ffffff", "#dfe7f5", "#7f8db0"],
  ["#ff9ccb", "#cf1a74", "#62083a"],
  ["#d8ffee", "#55d6ac", "#146c53"],
];
export const PRINTS = ["plain", "snow", "candy", "dots", "plain", "snow"];

function outline(g, r) {
  g.beginPath();
  g.moveTo(0, -1.15 * r);
  g.bezierCurveTo(0.62 * r, -1.15 * r, r, -0.72 * r, r, -0.14 * r);
  g.bezierCurveTo(r, 0.52 * r, 0.42 * r, 0.98 * r, 0.09 * r, 1.25 * r);
  g.lineTo(-0.09 * r, 1.25 * r);
  g.bezierCurveTo(-0.42 * r, 0.98 * r, -r, 0.52 * r, -r, -0.14 * r);
  g.bezierCurveTo(-r, -0.72 * r, -0.62 * r, -1.15 * r, 0, -1.15 * r);
  g.closePath();
}

// The print follows the round body: narrower and closer together toward the edges.
function print(g, r, kind, light, ink = light ? "#d5304a" : "#ffffff") {
  g.strokeStyle = g.fillStyle = ink;
  g.lineCap = "round";
  g.globalAlpha = light ? 0.85 : 0.82;
  if (kind === "candy") {
    const pole = (k, up) => {
      g.bezierCurveTo(
        k * r * 1.32,
        (up ? 0.55 : -0.8) * r,
        k * r * 1.32,
        (up ? -0.8 : 0.55) * r,
        0,
        (up ? -1.2 : 1.27) * r,
      );
    };
    for (const [a, b] of [
      [-1, -0.78],
      [-0.52, -0.2],
      [0.14, 0.46],
      [0.73, 0.96],
    ]) {
      g.beginPath();
      g.moveTo(0, -1.2 * r);
      pole(a, false);
      pole(b, true);
      g.fill();
    }
  } else if (kind === "snow" || kind === "dots") {
    for (let row = -1; row <= 2; row++)
      for (let c = -2; c <= 2; c++) {
        const lon = (c + (row & 1 ? 0.5 : 0)) * 0.62,
          lat = row * 0.5 - 0.22;
        if (Math.abs(lon) > 1.4) continue;
        const sx = Math.cos(lon),
          sy = Math.cos(lat);
        g.save();
        g.translate(Math.sin(lon) * sy * r * 0.97, Math.sin(lat) * r * 1.08);
        g.scale(Math.max(0.18, sx), Math.max(0.3, sy));
        if (kind === "dots") {
          g.beginPath();
          g.arc(0, 0, r * 0.1, 0, TAU);
          g.fill();
        } else snowflake(g, 0, 0, r * ((row + c) & 1 ? 0.12 : 0.21));
        g.restore();
      }
  }
  g.globalAlpha = 1;
}

/** One balloon of half-width r, its middle at the centre of the picture. */
export function paintBalloon(
  r,
  [lite, body, deep, ink],
  kind,
  dim,
  k,
  blur = 0,
) {
  const pad = blur * 3 + 2,
    s = sheet(r * 2 + pad * 2, r * 2.9 + pad * 2, k),
    { g } = s;
  s.ox = r + pad;
  s.oy = r * 1.2 + pad;
  if (blur) g.filter = `blur(${blur * k}px)`;
  const t = blur ? sheet(s.w, s.h, k) : s,
    p = t.g;
  p.translate(s.ox, s.oy);
  // The knot and its lip.
  p.fillStyle = deep;
  p.beginPath();
  p.moveTo(-0.07 * r, 1.2 * r);
  p.lineTo(-0.17 * r, 1.44 * r);
  p.quadraticCurveTo(0, 1.37 * r, 0.17 * r, 1.44 * r);
  p.lineTo(0.07 * r, 1.2 * r);
  p.fill();
  p.fillStyle = body;
  p.beginPath();
  p.ellipse(0, 1.43 * r, 0.17 * r, 0.05 * r, 0, 0, TAU);
  p.fill();

  p.save();
  outline(p, r);
  p.clip();
  const full = () => p.fillRect(-r * 1.1, -r * 1.3, r * 2.2, r * 2.7);
  let q = p.createRadialGradient(
    -0.36 * r,
    -0.5 * r,
    0.04 * r,
    -0.04 * r,
    0,
    1.42 * r,
  );
  q.addColorStop(0, lite);
  q.addColorStop(0.42, body);
  q.addColorStop(0.72, body);
  q.addColorStop(1, deep);
  p.fillStyle = q;
  full();
  if (kind !== "plain") print(p, r, kind, body === "#dfe7f5", ink);
  // Shade gathering round the edge.
  q = p.createRadialGradient(
    -0.16 * r,
    -0.2 * r,
    0.55 * r,
    -0.06 * r,
    0,
    1.36 * r,
  );
  q.addColorStop(0, rgba(deep, 0));
  q.addColorStop(0.6, rgba(deep, 0.28));
  q.addColorStop(1, rgba(deep, 0.92));
  p.fillStyle = q;
  full();
  // Light passing through the rubber, low on the far side.
  p.globalCompositeOperation = "screen";
  q = p.createRadialGradient(
    0.34 * r,
    0.62 * r,
    0,
    0.34 * r,
    0.62 * r,
    0.8 * r,
  );
  q.addColorStop(0, rgba(lite, 0.55));
  q.addColorStop(1, rgba(lite, 0));
  p.fillStyle = q;
  full();
  // A cool rim down the right.
  q = p.createLinearGradient(0.35 * r, 0, r, 0);
  q.addColorStop(0, "rgba(205,235,255,0)");
  q.addColorStop(1, "rgba(205,235,255,.62)");
  p.strokeStyle = q;
  p.lineWidth = 0.1 * r;
  outline(p, r * 0.985);
  p.stroke();
  p.globalCompositeOperation = "source-over";
  // The window's reflection, soft around a hard core, and a small glint under it.
  const spot = (x, y, rx, ry, rot, a, hard) => {
    p.save();
    p.translate(x * r, y * r);
    p.rotate(rot);
    p.scale(rx * r, ry * r);
    const w = p.createRadialGradient(0, 0, hard, 0, 0, 1);
    w.addColorStop(0, `rgba(255,255,255,${a})`);
    w.addColorStop(1, "rgba(255,255,255,0)");
    p.fillStyle = w;
    p.beginPath();
    p.arc(0, 0, 1, 0, TAU);
    p.fill();
    p.restore();
  };
  spot(-0.4, -0.56, 0.34, 0.5, 0.62, 0.5, 0);
  spot(-0.43, -0.6, 0.14, 0.29, 0.66, 0.96, 0.55);
  spot(-0.68, -0.12, 0.05, 0.1, 0.2, 0.8, 0.4);
  p.restore();
  if (dim) {
    p.globalCompositeOperation = "source-atop";
    p.fillStyle = `rgba(13,54,42,${dim})`;
    p.fillRect(-s.ox, -s.oy, s.w, s.h);
    p.globalCompositeOperation = "source-over";
  }
  if (blur) g.drawImage(t.cv, 0, 0, s.w, s.h);
  return s;
}

/** What a balloon of half-width r and paint p throws out when it goes, into a flying().
    papers: the colours of the paper snow inside. */
export function burstBits(
  add,
  x,
  y,
  r,
  p,
  papers = ["#ffffff", "#d9fff0", "#ff6b80", "#4fd99c"],
) {
  add({ k: "flash", x, y, r, life: 190 });
  add({ k: "ring", x, y, r, life: 340, c: p[0] });
  // The torn rubber: curled pieces thrown out and tumbling down.
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * TAU + rnd(-0.2, 0.2),
      v = r * rnd(5, 10);
    add({
      k: "rag",
      x: x + Math.cos(a) * r * 0.6,
      y: y + Math.sin(a) * r * 0.7,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - r * 2,
      s: r * rnd(0.18, 0.42),
      a,
      va: rnd(-14, 14),
      sp: rnd(8, 18),
      life: rnd(480, 820),
      c: p[1],
      c2: p[0],
      c3: p[2],
    });
  }
  // Paper snow that was inside it.
  for (let i = 0; i < 30; i++) {
    const a = rnd(0, TAU),
      v = r * rnd(1.5, 9);
    add({
      k: i % 4 ? "paper" : "flake",
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - r * 1.6,
      s: r * rnd(0.05, 0.1),
      a,
      va: rnd(-9, 9),
      sp: rnd(6, 15),
      life: rnd(700, 1250),
      c: pick([...papers, p[0]]),
    });
  }
}
