// The balloon shooting range, shared by the single and the group draw (its balloons also
// float in dartSky.js): glossy printed
// balloons float up over the whole stage and a long wooden rifle fires corks at them.
// Every balloon, the gun and the soft lights are painted once into small pictures; a frame
// only moves those pictures, so it stays smooth on a slow machine.

import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  paintGlow,
  pick,
  put,
  rgba,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";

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

/**
 * The cork rifle seen from the side, muzzle up, its butt at the foot of the picture. The
 * barrel lies on x = 0, the trigger is to the right of it and the scope to the left.
 */
function paintGun(L, k) {
  const s = sheet(L * 0.44, L * 1.08, k),
    { g } = s;
  s.ox = L * 0.2;
  s.oy = L * 1.03;
  g.translate(s.ox, s.oy);
  // From here on: x across the rifle, y along it, butt to muzzle.
  g.scale(L, -L);
  g.lineJoin = g.lineCap = "round";
  const EDGE = "rgba(10,14,20,.7)";
  const across = (a, b, ...stops) => {
    const q = g.createLinearGradient(a, 0, b, 0);
    stops.forEach(([o, c]) => q.addColorStop(o, c));
    return q;
  };
  const steel = (a, b) =>
    across(
      a,
      b,
      [0, "#5b6675"],
      [0.28, "#d3dbe5"],
      [0.5, "#8793a3"],
      [1, "#333c49"],
    );
  const black = (a, b) =>
    across(
      a,
      b,
      [0, "#3a4350"],
      [0.3, "#8d99a8"],
      [0.55, "#3c4552"],
      [1, "#171c24"],
    );
  const shape = (fill, draw, edge = 0.006) => {
    g.beginPath();
    draw();
    g.closePath();
    g.strokeStyle = EDGE;
    g.lineWidth = edge;
    g.stroke();
    g.fillStyle = fill;
    g.fill();
  };
  // A round part from y0 to y1, its middle at x, w0 and w1 its half-widths.
  const tube = (x, y0, w0, y1, w1, paint) => {
    const w = Math.max(w0, w1);
    shape(paint(x - w, x + w), () => {
      g.moveTo(x - w0, y0);
      g.lineTo(x - w1, y1);
      g.lineTo(x + w1, y1);
      g.lineTo(x + w0, y0);
    });
  };

  // Trigger and its guard, behind the stock.
  for (const [c, w] of [
    [EDGE, 0.017],
    ["#98a4b3", 0.009],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(0.045, 0.445);
    g.bezierCurveTo(0.112, 0.445, 0.118, 0.4, 0.108, 0.345);
    g.quadraticCurveTo(0.1, 0.318, 0.06, 0.322);
    g.moveTo(0.045, 0.395);
    g.quadraticCurveTo(0.07, 0.392, 0.086, 0.372);
    g.stroke();
  }

  // Barrel and front sight.
  shape("#2b333f", () => {
    g.moveTo(-0.018, 0.9);
    g.lineTo(-0.047, 0.925);
    g.lineTo(-0.047, 0.938);
    g.lineTo(-0.018, 0.938);
  });
  tube(0, 0.45, 0.024, 0.95, 0.02, steel);
  tube(0, 0.915, 0.027, 0.965, 0.027, black);

  // Walnut stock: butt, grip and fore-end in one piece.
  const stock = () => {
    g.moveTo(-0.014, 0);
    g.bezierCurveTo(-0.012, 0.1, -0.002, 0.2, 0.014, 0.265);
    g.quadraticCurveTo(0.012, 0.31, -0.016, 0.335);
    g.lineTo(0.006, 0.5);
    g.lineTo(0.008, 0.715);
    g.quadraticCurveTo(0.05, 0.735, 0.052, 0.69);
    g.quadraticCurveTo(0.064, 0.55, 0.058, 0.43);
    g.lineTo(0.056, 0.345);
    g.bezierCurveTo(0.066, 0.315, 0.108, 0.3, 0.122, 0.262);
    g.quadraticCurveTo(0.122, 0.232, 0.092, 0.232);
    g.bezierCurveTo(0.088, 0.17, 0.13, 0.09, 0.168, 0.004);
    g.quadraticCurveTo(0.075, -0.012, -0.014, 0);
  };
  shape(
    across(
      -0.02,
      0.17,
      [0, "#c08a5c"],
      [0.18, "#a56a3e"],
      [0.5, "#7f4a28"],
      [1, "#472312"],
    ),
    stock,
  );
  g.save();
  g.beginPath();
  stock();
  g.clip();
  // Grain, then the rubber plate at the shoulder.
  g.lineWidth = 0.003;
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = i & 1 ? "rgba(52,22,8,.35)" : "rgba(236,186,136,.2)";
    g.beginPath();
    g.moveTo(-0.01 + i * 0.022, 0);
    g.bezierCurveTo(
      i * 0.015,
      0.12,
      0.014 + i * 0.009,
      0.2,
      0.014 + i * 0.009,
      0.3,
    );
    g.bezierCurveTo(
      0.01 + i * 0.006,
      0.42,
      0.014 + i * 0.005,
      0.6,
      0.012 + i * 0.005,
      0.74,
    );
    g.stroke();
  }
  g.fillStyle = "#e9dcc6";
  g.fillRect(-0.05, 0.026, 0.3, 0.006);
  g.fillStyle = "#232931";
  g.fillRect(-0.05, -0.05, 0.3, 0.076);
  // Crossed cuts where the hand holds the fore-end.
  g.beginPath();
  g.rect(0.022, 0.53, 0.05, 0.13);
  g.clip();
  g.strokeStyle = "rgba(40,16,6,.55)";
  g.lineWidth = 0.0028;
  g.beginPath();
  for (let y = 0.45; y < 0.7; y += 0.014) {
    g.moveTo(0.02, y);
    g.lineTo(0.08, y + 0.06);
    g.moveTo(0.02, y + 0.06);
    g.lineTo(0.08, y);
  }
  g.stroke();
  g.restore();

  // Receiver, its port and the bolt.
  tube(0, 0.335, 0.026, 0.505, 0.028, steel);
  g.fillStyle = "#1b212a";
  g.fillRect(-0.008, 0.415, 0.018, 0.062);
  g.strokeStyle = EDGE;
  g.lineWidth = 0.02;
  g.beginPath();
  g.moveTo(0.004, 0.375);
  g.lineTo(0.046, 0.352);
  g.stroke();
  g.strokeStyle = "#c3ccd8";
  g.lineWidth = 0.011;
  g.stroke();
  const knob = g.createRadialGradient(0.043, 0.357, 0, 0.048, 0.35, 0.017);
  knob.addColorStop(0, "#ffffff");
  knob.addColorStop(0.45, "#a4afbd");
  knob.addColorStop(1, "#3b4552");
  shape(knob, () => g.arc(0.048, 0.35, 0.016, 0, TAU));

  // Scope: two mounts, the tube, its turret, the eyepiece and the front bell.
  const M = -0.07;
  for (const y of [0.375, 0.475]) {
    shape("#2b333f", () => g.rect(M + 0.005, y - 0.011, 0.05, 0.022));
  }
  shape("#566170", () => g.rect(M - 0.036, 0.413, 0.03, 0.026));
  tube(M, 0.31, 0.015, 0.57, 0.015, black);
  tube(M, 0.268, 0.024, 0.325, 0.02, black);
  tube(M, 0.545, 0.016, 0.585, 0.028, black);
  tube(M, 0.585, 0.028, 0.632, 0.028, black);
  tube(M, 0.632, 0.024, 0.638, 0.024, () => "#9fd6e6");
  return s;
}

function paintCork(r, k) {
  const s = sheet(r * 2.4, r * 2.8, k),
    { g } = s;
  s.ox = r * 1.2;
  s.oy = r * 1.4;
  g.translate(s.ox, s.oy);
  const q = g.createLinearGradient(-r, 0, r, 0);
  q.addColorStop(0, "#8d6748");
  q.addColorStop(0.35, "#efd2b0");
  q.addColorStop(1, "#7c573b");
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(-r, r);
  g.lineTo(-r * 0.82, -r * 0.9);
  g.quadraticCurveTo(0, -r * 1.3, r * 0.82, -r * 0.9);
  g.lineTo(r, r);
  g.quadraticCurveTo(0, r * 1.35, -r, r);
  g.fill();
  g.fillStyle = "rgba(80,48,28,.5)";
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.arc(rnd(-0.6, 0.6) * r, rnd(-0.7, 0.8) * r, r * rnd(0.05, 0.11), 0, TAU);
    g.fill();
  }
  return s;
}

/**
 * Set the range up in `root`.
 * targets: balloons that hold a number, { x, y, r, clear } (clear: half-width of the room
 *   its number needs once it is out), in stage pixels.
 * plan(field): the shots in order, [{ balloon, hit, onPop }], hit in ms.
 * Returns { balloons, step(t, dt) }; the caller runs step once a frame.
 */
export function balloonRange({ root, W, H, D, targets, plan, others = 26 }) {
  const { k, still, live } = stage(root, W, H);

  // Far away: small balloons out of focus and soft lights, painted once and drifting up.
  const far = still();
  for (let i = 0; i < 16; i++) {
    const r = H * rnd(0.02, 0.06);
    far.g.globalAlpha = rnd(0.05, 0.13);
    put(
      far.g,
      paintGlow(r, pick(["190,255,225", "255,255,255", "255,190,205"]), 1),
      rnd(0, W),
      rnd(0, H),
    );
  }
  far.g.globalAlpha = 0.75;
  for (let i = 0; i < 20; i++) {
    const r = H * rnd(0.022, 0.042);
    put(
      far.g,
      paintBalloon(r, pick(PAINTS), "plain", 0.5, k, r * 0.1),
      rnd(0, W),
      rnd(0.08, 0.95) * H,
    );
  }
  far.cv.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 260,
    fill: "backwards",
  });
  far.cv.animate(
    [
      { transform: `translateY(${H * 0.03}px)` },
      { transform: `translateY(${-H * 0.05}px)` },
    ],
    { duration: D + 1500, fill: "forwards" },
  );

  // The balloons in play. The ones with numbers never share a colour.
  const paints = mixUp([...PAINTS]),
    prints = mixUp([...PRINTS]),
    IN = Math.min(620, D * 0.26),
    cache = new Map();
  const make = (x, y, r, i, z) => {
    // A few sizes per look, so many balloons share a picture.
    const R = Math.round(r / (H * 0.012)) * H * 0.012,
      p = paints[i % paints.length],
      kind = prints[(i + Math.floor(i / paints.length)) % prints.length],
      dim = z < 0.45 ? 0.3 : z < 1 ? 0.12 : 0,
      key = [R, p[1], kind, dim].join();
    if (!cache.has(key)) cache.set(key, paintBalloon(R, p, kind, dim, k));
    return {
      x,
      y,
      r: R,
      z,
      p,
      spr: cache.get(key),
      ph: rnd(0, TAU),
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      hx: 0,
      hy: 0,
      wait: rnd(0, IN * 0.55),
      len: rnd(1.3, 2),
      gone: false,
    };
  };
  const front = targets.map((q, i) =>
      Object.assign(make(q.x, q.y, q.r, i, 1), { clear: q.clear }),
    ),
    rest = [];
  for (let n = 0; n < 1500 && rest.length < others; n++) {
    const z = Math.random(),
      r = H * (0.062 + 0.045 * z),
      x = rnd(-0.01, 1.01) * W,
      y = rnd(0.1, 0.9) * H;
    if (Math.abs(x - W / 2) < W * 0.1 + r && y > H * 0.62) continue;
    if (Math.abs(x - W / 2) < W * 0.16 + r && y < H * 0.24 + r) continue;
    const near = (o, f) =>
      Math.hypot(x - o.x, (y - o.y) * 0.84) < (r + o.r) * f;
    if (front.some((o) => near(o, 1.02)) || rest.some((o) => near(o, 0.86)))
      continue;
    rest.push(make(x, y, r, front.length + rest.length, z));
  }
  rest.sort((a, b) => a.z - b.z);
  const all = [...rest, ...front];

  const main = live(),
    { g } = main;
  // Two big balloons close to the viewer, out of focus at the lower corners.
  [-1, 1].forEach((m, i) => {
    const r = H * rnd(0.17, 0.2),
      s = paintBalloon(
        r,
        paints[(front.length + 2 + i * 3) % paints.length],
        "plain",
        0.1,
        1,
        r * 0.075,
      ),
      x = W / 2 + m * W * rnd(0.5, 0.53),
      y = H * rnd(0.98, 1.06);
    s.cv.style.cssText = `position:absolute;left:${x - s.ox}px;top:${y - s.oy}px;width:${s.w}px;height:${s.h}px;opacity:.92`;
    root.append(s.cv);
    s.cv.animate(
      [
        { transform: `translateY(${H * 0.4}px)` },
        { transform: "none", offset: 0.3, easing: "linear" },
        { transform: `translateY(${-H * 0.05}px)` },
      ],
      { duration: D + 800, easing: "cubic-bezier(.2,.8,.4,1)", fill: "both" },
    );
  });

  // The gun, its cork, and where they point.
  const GL = H * 0.46,
    gun = paintGun(GL, k),
    PX = W / 2,
    PY = H * 1.01,
    CR = GL * 0.026,
    cork = paintCork(CR, k);
  const field = { balloons: rest, targets: front };
  const shots = plan(field).map((s) => ({ ...s, state: 0 })),
    gap = shots.length > 1 ? shots[1].hit - shots[0].hit : D * 0.3,
    FLY = clamp(D * 0.05, 60, 130),
    GLIDE = clamp(gap * 0.55, 110, 300);
  // The side the rifle leans to, so that its trigger hangs below the barrel: 1 right, -1
  // left. A shot straight up keeps the side it has.
  const lean = (o, now) =>
    Math.abs(o.balloon.x - PX) < W * 0.02 ? now : Math.sign(o.balloon.x - PX);
  let side = shots.length ? lean(shots[0], 1) : 1,
    roll = side;

  const { add, step: fly } = flying(g, H);
  let fired = -1e9,
    now = 0;

  const pos = (o) => {
    const e = easeOut(clamp((now - o.wait) / IN, 0, 1));
    return [
      o.x + o.dx + Math.sin(now / 760 + o.ph) * o.r * 0.07,
      o.y +
        o.dy +
        (1 - e) * H * 1.15 +
        Math.sin(now / 520 + o.ph * 1.7) * o.r * 0.09,
    ];
  };

  function burst(o) {
    const [x, y] = pos(o);
    o.gone = true;
    burstBits(add, x, y, o.r, o.p);
    // The air it gives off shoves its neighbours, and they make room for the number.
    for (const b of all) {
      if (b.gone) continue;
      const ux = b.x + b.hx - o.x,
        uy = b.y + b.hy - o.y,
        d = Math.max(1, Math.hypot(ux, uy));
      if (d < H * 0.5) {
        const f = (1 - d / (H * 0.5)) * H * 1.5;
        b.vx += (ux / d) * f;
        b.vy += (uy / d) * f;
      }
      if (o.clear && !front.includes(b)) {
        const need = Math.hypot(
          ux / (o.clear + b.r),
          uy / (o.clear * 0.42 + b.r * 1.25),
        );
        if (need < 1) {
          const e = 1 / Math.max(0.25, need) - 1;
          b.hx += ux * e;
          b.hy += uy * e;
        }
      }
    }
  }

  field.step = (t, dt) => {
    const s = dt / 1000;
    now = t;
    main.begin(t, dt);

    // Where the sight is: up from the gun, then from balloon to balloon, still before a shot.
    let ax = PX,
      ay = H * 0.62,
      lock = 0;
    for (const o of shots) {
      const from = o.hit - FLY - GLIDE * 1.25;
      if (t < from) break;
      const q = easeInOut(clamp((t - from) / GLIDE, 0, 1)),
        [tx, ty] = o.balloon.gone
          ? [o.balloon.lx, o.balloon.ly]
          : pos(o.balloon);
      ax += (tx - ax) * q;
      ay += (ty - ay) * q;
      lock = o.state < 2 ? q : 0;
      side = lean(o, side);
    }
    roll += (side - roll) * (1 - Math.exp(-dt / 45));
    const th = clamp(Math.atan2(ax - PX, PY - ay), -1.25, 1.25),
      kick = Math.max(0, 1 - (t - fired) / 170) ** 2 * GL * 0.13,
      ux = Math.sin(th),
      uy = -Math.cos(th),
      mx = PX + ux * (GL * 0.97 - kick),
      my = PY + uy * (GL * 0.97 - kick);

    for (const o of shots) {
      if (!o.state && t >= o.hit - FLY) {
        o.state = 1;
        fired = t;
        o.from = [mx, my];
        for (let i = 0; i < 10; i++) {
          const v = H * rnd(0.05, 0.5);
          add({
            k: "puff",
            x: mx,
            y: my,
            vx: ux * v + rnd(-1, 1) * H * 0.09,
            vy: uy * v + rnd(-1, 1) * H * 0.09,
            s: H * rnd(0.02, 0.045),
            life: rnd(280, 560),
            drag: 4,
            fall: 0,
          });
        }
      }
      if (o.state === 1 && t >= o.hit) {
        o.state = 2;
        [o.balloon.lx, o.balloon.ly] = pos(o.balloon);
        burst(o.balloon);
        o.onPop?.(o.balloon);
      }
    }

    // Balloons and their ribbons.
    g.lineCap = "round";
    for (const o of all) {
      if (o.gone) continue;
      o.vx += ((o.hx - o.dx) * 70 - o.vx * 7) * s;
      o.vy += ((o.hy - o.dy) * 70 - o.vy * 7) * s;
      o.dx += o.vx * s;
      o.dy += o.vy * s;
      const [x, y] = pos(o);
      if (y - o.r * 1.3 > H) continue;
      const tilt =
          Math.sin(t / 640 + o.ph) * 0.06 + clamp(o.vx / (H * 3), -0.35, 0.35),
        cs = Math.cos(tilt),
        sn = Math.sin(tilt),
        kx = x - sn * o.r * 1.45,
        ky = y + cs * o.r * 1.45,
        L = o.r * o.len,
        w =
          Math.sin(t / 420 + o.ph) * o.r * 0.16 - clamp(o.vx * 0.05, -o.r, o.r);
      g.globalAlpha = 0.35 + 0.4 * o.z;
      g.strokeStyle = "#f3f6ff";
      g.lineWidth = Math.max(0.8, o.r * 0.028);
      g.beginPath();
      g.moveTo(kx, ky);
      g.bezierCurveTo(
        kx + o.r * 0.2,
        ky + L * 0.3,
        kx - o.r * 0.22 + w,
        ky + L * 0.55,
        kx + w * 1.4,
        ky + L,
      );
      g.stroke();
      g.globalAlpha = 1;
      g.translate(x, y);
      g.rotate(tilt);
      put(g, o.spr, 0, 0);
      main.home();
    }

    // What the pops throw out.
    fly(dt);

    // The cork in the air, smaller as it goes away.
    for (const o of shots) {
      if (o.state !== 1) continue;
      const q = clamp((t - o.hit + FLY) / FLY, 0, 1),
        [tx, ty] = pos(o.balloon),
        x = o.from[0] + (tx - o.from[0]) * q,
        y = o.from[1] + (ty - o.from[1]) * q;
      g.strokeStyle = "rgba(255,255,255,.5)";
      g.lineWidth = CR * 0.8 * (1 - q * 0.5);
      g.beginPath();
      g.moveTo(x - (x - o.from[0]) * 0.35, y - (y - o.from[1]) * 0.35);
      g.lineTo(x, y);
      g.stroke();
      g.save();
      g.translate(x, y);
      g.rotate(th + q * 5);
      g.scale(1.25 - q * 0.5, 1.25 - q * 0.5);
      put(g, cork, 0, 0);
      g.restore();
    }

    // The gun rises into view, swings after the sight and kicks back when it fires.
    const up = easeOut(clamp(t / IN, 0, 1));
    g.save();
    g.translate(PX, PY + (1 - up) * GL);
    g.rotate(th);
    g.translate(0, kick);
    // Rolled over to the other side on its way there, never edge-on.
    g.scale((roll < 0 ? -1 : 1) * Math.max(0.35, Math.abs(roll)), 1);
    if (t - fired > 90) put(g, cork, 0, -GL * 0.985);
    put(g, gun, 0, 0);
    g.restore();

    // The sight: a ring that closes in as it settles on a balloon.
    const left = shots.some((o) => o.state < 2),
      show =
        clamp((t - IN * 0.6) / 200, 0, 1) *
        (left ? 1 : clamp(1 - (t - fired - FLY) / 160, 0, 1));
    if (show > 0) {
      const R = H * (0.062 - 0.018 * lock);
      g.save();
      g.globalAlpha = show;
      g.translate(ax, ay);
      g.rotate((1 - lock) * 0.8);
      for (const [c, w] of [
        ["rgba(20,10,24,.45)", 0.0085],
        ["#ffffff", 0.0042],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = H * w;
        g.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = (i * TAU) / 4;
          g.moveTo(Math.cos(a + 0.22) * R, Math.sin(a + 0.22) * R);
          g.arc(0, 0, R, a + 0.22, a + TAU / 4 - 0.22);
          g.moveTo(Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.25);
          g.lineTo(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62);
        }
        g.stroke();
      }
      g.fillStyle = "#ff2f4d";
      g.beginPath();
      g.arc(0, 0, H * 0.006, 0, TAU);
      g.fill();
      g.restore();
    }
  };
  return field;
}
