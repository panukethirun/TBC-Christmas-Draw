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
export const PRINTS = ["snow", "candy", "dots", "nordic", "candy", "snow"];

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

// The prints go round with the balloon: every mark has a longitude, lon, that spin moves on.
const PITCH = 0.62; // between two marks of a row
function around(spin, half, fn) {
  const from = Math.ceil((-1.45 - spin) / PITCH - half),
    to = Math.floor((1.45 - spin) / PITCH - half);
  for (let c = from; c <= to; c++) fn(c, (c + half) * PITCH + spin);
}
function print(g, r, kind, ink, spin, flake) {
  g.strokeStyle = g.fillStyle = ink;
  g.lineCap = g.lineJoin = "round";
  g.globalAlpha *= 0.84;
  if (kind === "candy") {
    // Upright stripes from the crown to the knot, narrower toward the edges.
    const pole = (k, up) =>
      g.bezierCurveTo(
        k * r * 1.32,
        (up ? 0.55 : -0.8) * r,
        k * r * 1.32,
        (up ? -0.8 : 0.55) * r,
        0,
        (up ? -1.2 : 1.27) * r,
      );
    const edge = (lon) => Math.sin(Math.max(-1.571, Math.min(1.571, lon)));
    g.beginPath();
    for (let c = -4; c <= 4; c++) {
      const lon = c * 0.7 + (spin % 0.7);
      if (lon + 0.34 < -1.57 || lon > 1.57) continue;
      g.moveTo(0, -1.2 * r);
      pole(edge(lon), false);
      pole(edge(lon + 0.34), true);
    }
    g.fill();
  } else if (kind === "nordic") {
    // Two zigzags round the middle, like the border of a jumper, and dots between them.
    const at = (lon, lat) => [
      Math.sin(lon) * Math.cos(lat) * r * 0.99,
      (Math.sin(lat) * 1.08 - 0.12 + 0.07 * Math.cos(lon)) * r,
    ];
    g.lineWidth = r * 0.055;
    g.beginPath();
    for (const m of [-1, 1]) {
      let pen = false;
      for (let i = -12; i <= 12; i++) {
        const lon = i * (PITCH / 2) + (spin % PITCH);
        if (Math.abs(lon) > 1.5) continue;
        const [x, y] = at(lon, m * (i & 1 ? 0.42 : 0.26));
        g[pen ? "lineTo" : "moveTo"](x, y);
        pen = true;
      }
    }
    g.stroke();
    g.beginPath();
    for (const [lat, size, half] of [
      [0, 0.085, 0],
      [-0.62, 0.05, 0.5],
      [0.62, 0.05, 0.5],
    ])
      around(spin, half, (_, lon) => {
        const [x, y] = at(lon, lat);
        g.moveTo(x, y);
        g.ellipse(
          x,
          y,
          r * size * Math.max(0.15, Math.cos(lon)),
          r * size,
          0,
          0,
          TAU,
        );
      });
    g.fill();
  } else if (kind === "snow" || kind === "dots") {
    for (let row = -1; row <= 2; row++)
      around(spin, row & 1 ? 0.5 : 0, (c, lon) => {
        const lat = row * 0.5 - 0.22,
          sy = Math.cos(lat),
          x = Math.sin(lon) * sy * r * 0.97,
          y = Math.sin(lat) * r * 1.08,
          w = Math.max(0.12, Math.cos(lon)),
          h = Math.max(0.3, sy);
        if (kind === "dots") {
          g.beginPath();
          g.ellipse(x, y, r * 0.1 * w, r * 0.1 * h, 0, 0, TAU);
          g.fill();
        } else {
          const q = r * ((row + c) & 1 ? 0.15 : 0.25);
          g.drawImage(flake.cv, x - q * w, y - q * h, q * 2 * w, q * 2 * h);
        }
      });
  }
}

/**
 * One balloon of half-width r. The rubber and its gloss are painted once; the print between
 * them is drawn every frame, so that it can turn. draw(g, o): x, y: its middle; tilt; spin:
 * how far it has turned about its string; e: how it is stretched, [xx, yy, xy], 0 at rest.
 */
export function makeBalloon(r, [lite, body, deep, own], kind, dim, k) {
  const pad = 2,
    layer = () => {
      const s = sheet(r * 2 + pad * 2, r * 2.7 + pad * 2, k);
      s.ox = r + pad;
      s.oy = r * 1.17 + pad;
      s.g.translate(s.ox, s.oy);
      return s;
    },
    under = layer(),
    over = layer(),
    ink = own ?? (body === "#dfe7f5" ? "#d5304a" : "#ffffff"),
    full = (g) => g.fillRect(-r * 1.1, -r * 1.3, r * 2.2, r * 2.7);

  // The knot and its lip, and the rubber.
  let g = under.g;
  g.fillStyle = deep;
  g.beginPath();
  g.moveTo(-0.07 * r, 1.2 * r);
  g.lineTo(-0.17 * r, 1.44 * r);
  g.quadraticCurveTo(0, 1.37 * r, 0.17 * r, 1.44 * r);
  g.lineTo(0.07 * r, 1.2 * r);
  g.fill();
  g.fillStyle = body;
  g.beginPath();
  g.ellipse(0, 1.43 * r, 0.17 * r, 0.05 * r, 0, 0, TAU);
  g.fill();
  outline(g, r);
  g.clip();
  let q = g.createRadialGradient(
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
  g.fillStyle = q;
  full(g);

  // Over the print: shade gathering round the edge.
  g = over.g;
  g.save();
  outline(g, r);
  g.clip();
  q = g.createRadialGradient(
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
  g.fillStyle = q;
  full(g);
  // Light passing through the rubber, low on the far side.
  q = g.createRadialGradient(
    0.34 * r,
    0.62 * r,
    0,
    0.34 * r,
    0.62 * r,
    0.8 * r,
  );
  q.addColorStop(0, rgba(lite, 0.42));
  q.addColorStop(1, rgba(lite, 0));
  g.fillStyle = q;
  full(g);
  // A cool rim down the right.
  q = g.createLinearGradient(0.35 * r, 0, r, 0);
  q.addColorStop(0, "rgba(205,235,255,0)");
  q.addColorStop(1, "rgba(205,235,255,.5)");
  g.strokeStyle = q;
  g.lineWidth = 0.1 * r;
  outline(g, r * 0.985);
  g.stroke();
  // The window's reflection, soft around a hard core, and a small glint under it.
  const spot = (x, y, rx, ry, rot, a, hard) => {
    g.save();
    g.translate(x * r, y * r);
    g.rotate(rot);
    g.scale(rx * r, ry * r);
    const w = g.createRadialGradient(0, 0, hard, 0, 0, 1);
    w.addColorStop(0, `rgba(255,255,255,${a})`);
    w.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = w;
    g.beginPath();
    g.arc(0, 0, 1, 0, TAU);
    g.fill();
    g.restore();
  };
  spot(-0.4, -0.56, 0.34, 0.5, 0.62, 0.5, 0);
  spot(-0.43, -0.6, 0.14, 0.29, 0.66, 0.96, 0.55);
  spot(-0.68, -0.12, 0.05, 0.1, 0.2, 0.8, 0.4);
  // Far off, it sinks into the green of the stage.
  if (dim) {
    g.fillStyle = `rgba(13,54,42,${dim})`;
    full(g);
  }
  g.restore();

  // One snowflake of the print, squeezed into place wherever it goes.
  let flake = null;
  if (kind === "snow") {
    flake = sheet(r * 0.5, r * 0.5, k);
    flake.g.strokeStyle = ink;
    flake.g.lineCap = "round";
    snowflake(flake.g, r * 0.25, r * 0.25, r * 0.22);
  }
  const lay = (to, s) => to.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
  return {
    draw(to, { x, y, tilt = 0, spin = 0, e }) {
      to.save();
      to.translate(x, y);
      if (e) to.transform(1 + e[0], e[2], e[2], 1 + e[1], 0, 0);
      to.rotate(tilt);
      lay(to, under);
      if (kind !== "plain") {
        to.save();
        outline(to, r);
        to.clip();
        print(to, r, kind, ink, spin, flake);
        to.restore();
      }
      lay(to, over);
      to.restore();
    },
  };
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
