// The balloon shooting range, shared by the single and the group draw: glossy printed
// balloons float up over the whole stage and a candy-striped pop gun fires corks at them.
// Every balloon, the gun and the soft lights are painted once into small pictures; a frame
// only moves those pictures, so it stays smooth on a slow machine.

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (q) => 1 - (1 - q) ** 3;
const easeInOut = (q) => (q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const mixUp = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(0, i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Light, body and shade of each rubber. No orange, yellow or gold: those are wristbands.
const PAINTS = [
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
const PRINTS = ["plain", "snow", "candy", "dots", "plain", "snow"];

function sheet(w, h, k) {
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w * k);
  cv.height = Math.ceil(h * k);
  const g = cv.getContext("2d");
  g.setTransform(k, 0, 0, k, 0, 0);
  return { cv, g, w, h };
}
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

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

function snowflake(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.lineWidth = s * 0.13;
  for (let i = 0; i < 6; i++) {
    g.rotate(TAU / 6);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -s);
    g.moveTo(-s * 0.27, -s * 0.88);
    g.lineTo(0, -s * 0.6);
    g.lineTo(s * 0.27, -s * 0.88);
    g.moveTo(-s * 0.2, -s * 0.52);
    g.lineTo(0, -s * 0.32);
    g.lineTo(s * 0.2, -s * 0.52);
    g.stroke();
  }
  g.restore();
}

// The print follows the round body: narrower and closer together toward the edges.
function print(g, r, kind, light) {
  const ink = light ? "#d5304a" : "#ffffff";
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
function paintBalloon(r, [lite, body, deep], kind, dim, k, blur = 0) {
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
  if (kind !== "plain") print(p, r, kind, body === "#dfe7f5");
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

/** The pop gun seen from behind, barrel up, its pivot at the foot of the picture. */
function paintGun(L, k) {
  const s = sheet(L * 0.8, L * 1.12, k),
    { g } = s,
    X = (v) => v * L;
  s.ox = L * 0.4;
  s.oy = L * 1.06;
  g.translate(s.ox, s.oy);
  const tube = (y0, w0, y1, w1, fill) => {
    g.beginPath();
    g.moveTo(-X(w0), -X(y0));
    g.lineTo(-X(w1), -X(y1));
    g.quadraticCurveTo(0, -X(y1 + w1 * 0.3), X(w1), -X(y1));
    g.lineTo(X(w0), -X(y0));
    g.quadraticCurveTo(0, -X(y0 - w0 * 0.3), -X(w0), -X(y0));
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
  };
  const across = (w, ...stops) => {
    const q = g.createLinearGradient(-X(w), 0, X(w), 0);
    stops.forEach(([o, c]) => q.addColorStop(o, c));
    return q;
  };
  const round = (w) =>
    across(
      w,
      [0, "rgba(20,6,10,.62)"],
      [0.2, "rgba(20,6,10,.12)"],
      [0.34, "rgba(255,255,255,.55)"],
      [0.46, "rgba(255,255,255,0)"],
      [0.72, "rgba(20,6,10,.12)"],
      [1, "rgba(20,6,10,.72)"],
    );
  const silver = (w) =>
    across(
      w,
      [0, "#5d6a80"],
      [0.3, "#ffffff"],
      [0.52, "#b9c4d6"],
      [0.8, "#7f8ca3"],
      [1, "#465166"],
    );
  // Stock.
  tube(
    -0.06,
    0.2,
    0.3,
    0.125,
    across(
      0.17,
      [0, "#2c130b"],
      [0.3, "#9a5a35"],
      [0.5, "#74401f"],
      [1, "#2a120a"],
    ),
  );
  g.save();
  tube(-0.06, 0.2, 0.3, 0.125);
  g.clip();
  g.strokeStyle = "rgba(38,14,6,.4)";
  g.lineWidth = X(0.006);
  for (let i = -5; i <= 5; i++) {
    g.beginPath();
    g.moveTo(X(i * 0.04), X(0.08));
    g.bezierCurveTo(
      X(i * 0.036 + 0.02),
      -X(0.08),
      X(i * 0.026 - 0.015),
      -X(0.2),
      X(i * 0.024),
      -X(0.34),
    );
    g.stroke();
  }
  g.restore();
  // Barrel: red and white candy stripes wound round it.
  g.save();
  tube(0.29, 0.1, 0.94, 0.062);
  g.clip();
  g.fillStyle = "#fff8f4";
  g.fillRect(-X(0.2), -X(1), X(0.4), X(0.8));
  g.fillStyle = "#d8213b";
  for (let i = 0; i < 9; i++) {
    const y = 0.2 + i * 0.1;
    g.beginPath();
    g.moveTo(-X(0.13), -X(y));
    g.quadraticCurveTo(0, -X(y + 0.012), X(0.13), -X(y + 0.085));
    g.lineTo(X(0.13), -X(y + 0.135));
    g.quadraticCurveTo(0, -X(y + 0.062), -X(0.13), -X(y + 0.05));
    g.fill();
  }
  g.fillStyle = round(0.09);
  g.fillRect(-X(0.2), -X(1), X(0.4), X(0.8));
  g.restore();
  // Silver bands, the sight's bead and the muzzle.
  tube(0.27, 0.112, 0.325, 0.108, silver(0.11));
  tube(0.6, 0.086, 0.625, 0.085, silver(0.086));
  tube(0.9, 0.074, 0.955, 0.072, silver(0.074));
  g.fillStyle = "#1c2233";
  g.beginPath();
  g.ellipse(0, -X(0.965), X(0.056), X(0.016), 0, 0, TAU);
  g.fill();
  // A red bow with holly on the breech.
  const bow = (m) => {
    g.save();
    g.translate(0, -X(0.28));
    g.scale(m, 1);
    const q = g.createLinearGradient(0, -X(0.07), 0, X(0.08));
    q.addColorStop(0, "#ff5468");
    q.addColorStop(1, "#9c0f26");
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(X(0.06), -X(0.11), X(0.2), -X(0.12), X(0.2), -X(0.02));
    g.bezierCurveTo(X(0.2), X(0.06), X(0.07), X(0.05), 0, 0);
    g.fill();
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(X(0.09), X(0.07), X(0.13), X(0.19));
    g.lineTo(X(0.085), X(0.165));
    g.lineTo(X(0.05), X(0.2));
    g.quadraticCurveTo(X(0.04), X(0.08), 0, 0);
    g.fill();
    g.fillStyle = "rgba(90,4,20,.55)";
    g.beginPath();
    g.ellipse(X(0.115), -X(0.03), X(0.05), X(0.022), -0.25, 0, TAU);
    g.fill();
    g.fillStyle = "#1f8a55";
    g.beginPath();
    g.moveTo(X(0.01), -X(0.03));
    g.quadraticCurveTo(X(0.05), -X(0.05), X(0.06), -X(0.1));
    g.quadraticCurveTo(X(0.09), -X(0.09), X(0.12), -X(0.13));
    g.quadraticCurveTo(X(0.11), -X(0.04), X(0.01), -X(0.03));
    g.fill();
    g.restore();
  };
  bow(1);
  bow(-1);
  for (const [x, y, r] of [
    [-0.022, 0.285, 0.024],
    [0.024, 0.29, 0.024],
    [0, 0.322, 0.024],
  ]) {
    const q = g.createRadialGradient(
      X(x - 0.008),
      -X(y + 0.009),
      0,
      X(x),
      -X(y),
      X(r),
    );
    q.addColorStop(0, "#ffc3cb");
    q.addColorStop(0.35, "#ee2f49");
    q.addColorStop(1, "#8b0b20");
    g.fillStyle = q;
    g.beginPath();
    g.arc(X(x), -X(y), X(r), 0, TAU);
    g.fill();
  }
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

function paintGlow(r, rgb, k) {
  const s = sheet(r * 2, r * 2, k),
    q = s.g.createRadialGradient(r, r, 0, r, r, r);
  s.ox = s.oy = r;
  q.addColorStop(0, `rgba(${rgb},1)`);
  q.addColorStop(0.4, `rgba(${rgb},.42)`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  s.g.fillStyle = q;
  s.g.fillRect(0, 0, r * 2, r * 2);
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
  const k = Math.min(devicePixelRatio || 1, Math.max(1, 1920 / W)),
    layer = (w = W, h = H, x = 0, y = 0) => {
      const s = sheet(w, h, k);
      s.cv.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      root.append(s.cv);
      return s;
    },
    put = (g, s, x, y) => g.drawImage(s.cv, x - s.ox, y - s.oy, s.w, s.h);

  // Far away: small balloons out of focus and soft lights, painted once and drifting up.
  const far = layer();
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

  const main = layer(),
    { g } = main;
  // The scale it is drawn at: lowered once if the first frames show a slow machine.
  let K = k,
    seen = 0,
    spent = 0;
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
  const GL = H * 0.34,
    gun = paintGun(GL, k),
    PX = W / 2,
    PY = H * 1.03,
    CR = GL * 0.052,
    cork = paintCork(CR, k),
    puff = paintGlow(H * 0.05, "240,248,255", 1),
    flash = paintGlow(H * 0.2, "255,255,255", 1);
  const field = { balloons: rest, targets: front };
  const shots = plan(field).map((s) => ({ ...s, state: 0 })),
    gap = shots.length > 1 ? shots[1].hit - shots[0].hit : D * 0.3,
    FLY = clamp(D * 0.05, 60, 130),
    GLIDE = clamp(gap * 0.55, 110, 300);

  let bits = [];
  const add = (o) => bits.push({ age: 0, ...o });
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
    const [x, y] = pos(o),
      r = o.r;
    o.gone = true;
    add({ k: "flash", x, y, r, life: 190 });
    add({ k: "ring", x, y, r, life: 340, c: o.p[0] });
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
        c: o.p[1],
        c2: o.p[0],
        c3: o.p[2],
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
        c: pick(["#ffffff", "#d9fff0", "#ff6b80", "#4fd99c", o.p[0]]),
      });
    }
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

  const BITS = {
    flash(q, f) {
      g.globalAlpha = 1 - f;
      const s = q.r * (1.5 + 1.7 * f);
      g.drawImage(flash.cv, q.x - s, q.y - s, s * 2, s * 2);
    },
    ring(q, f) {
      g.globalAlpha = (1 - f) * 0.8;
      g.strokeStyle = q.c;
      g.lineWidth = q.r * 0.05 * (1 - f) + 0.5;
      g.beginPath();
      g.arc(q.x, q.y, q.r * (0.9 + 1.5 * easeOut(f)), 0, TAU);
      g.stroke();
    },
    rag(q, f) {
      g.globalAlpha = f > 0.6 ? (1 - f) / 0.4 : 1;
      const turn = Math.cos((q.age / 1000) * q.sp + q.a),
        s = q.s;
      g.translate(q.x, q.y);
      g.rotate(q.a + (q.age / 1000) * q.va);
      g.scale(1, 0.25 + 0.75 * Math.abs(turn));
      g.fillStyle = turn > 0 ? q.c : q.c3;
      g.beginPath();
      g.moveTo(-s, 0.25 * s);
      g.bezierCurveTo(-0.7 * s, -0.95 * s, 0.6 * s, -s, s, 0.1 * s);
      g.bezierCurveTo(0.6 * s, -0.2 * s, 0.25 * s, 0.5 * s, -0.1 * s, 0.2 * s);
      g.bezierCurveTo(-0.4 * s, -0.05 * s, -0.7 * s, 0.1 * s, -s, 0.25 * s);
      g.fill();
      g.strokeStyle = q.c2;
      g.lineWidth = s * 0.09;
      g.beginPath();
      g.moveTo(-0.75 * s, -0.2 * s);
      g.quadraticCurveTo(-0.1 * s, -0.95 * s, 0.7 * s, -0.28 * s);
      g.stroke();
    },
    paper(q, f) {
      g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1;
      g.fillStyle = q.c;
      g.translate(q.x, q.y);
      g.rotate(q.a + (q.age / 1000) * q.va);
      g.scale(1, Math.cos((q.age / 1000) * q.sp + q.a));
      g.fillRect(-q.s, -q.s * 0.6, q.s * 2, q.s * 1.2);
    },
    flake(q, f) {
      g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1;
      g.strokeStyle = "#ffffff";
      g.translate(q.x, q.y);
      g.rotate((q.age / 1000) * q.va * 0.4);
      snowflake(g, 0, 0, q.s * 1.9);
    },
    puff(q, f) {
      g.globalAlpha = (1 - f) * 0.5;
      const s = q.s * (0.5 + 1.4 * easeOut(f));
      g.drawImage(puff.cv, q.x - s, q.y - s, s * 2, s * 2);
    },
  };

  field.step = (t, dt) => {
    const s = dt / 1000;
    now = t;
    if (seen < 12 && t > 60) {
      spent += dt;
      if (++seen === 12 && spent > 12 * 24) {
        K = k * 0.62;
        main.cv.width = Math.ceil(W * K);
        main.cv.height = Math.ceil(H * K);
      }
    }
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, W, H);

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
    }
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
      g.setTransform(K, 0, 0, K, 0, 0);
    }

    // What the pops throw out.
    bits = bits.filter((q) => (q.age += dt) < q.life);
    for (const q of bits) {
      if (q.vx !== undefined) {
        const e = Math.exp(-(q.drag ?? 3.4) * s);
        q.vx *= e;
        q.vy = q.vy * e + (q.fall ?? H * 0.95) * s;
        q.x += q.vx * s;
        q.y += q.vy * s;
      }
      g.save();
      BITS[q.k](q, q.age / q.life);
      g.restore();
    }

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
